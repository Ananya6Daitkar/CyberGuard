"""
Data validation and loading utilities for cybercrime complaint data.

This module provides functions to validate CSV file structure, load data with proper
error handling, and ensure data integrity for the ML pipeline.
"""

import pandas as pd
import numpy as np
import os
from datetime import datetime
from typing import Optional, Tuple, List, Dict, Any
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Expected CSV columns and their data types
EXPECTED_COLUMNS = {
    'timestamp': 'datetime',
    'city': 'string',
    'crime_type': 'string', 
    'amount_stolen': 'numeric',
    'complainant_lat': 'numeric',
    'complainant_lon': 'numeric',
    'withdrawal_lat': 'numeric',
    'withdrawal_lon': 'numeric'
}

REQUIRED_COLUMNS = list(EXPECTED_COLUMNS.keys())

# Valid values for categorical columns
VALID_CITIES = ['Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Kolkata']
VALID_CRIME_TYPES = ['UPI Fraud', 'Phishing', 'Card Skimming', 'Loan App Fraud']

# Geographic bounds for India (approximate)
INDIA_LAT_BOUNDS = (6.0, 37.0)  # Southern to Northern extremes
INDIA_LON_BOUNDS = (68.0, 97.0)  # Western to Eastern extremes


def validate_csv_structure(file_path: str) -> Tuple[bool, List[str]]:
    """
    Validate the structure of a CSV file.
    
    Args:
        file_path: Path to the CSV file to validate
        
    Returns:
        Tuple of (is_valid, list_of_errors)
    """
    errors = []
    
    try:
        # Check if file exists
        if not os.path.exists(file_path):
            errors.append(f"File not found: {file_path}")
            return False, errors
            
        # Check if file is readable
        if not os.access(file_path, os.R_OK):
            errors.append(f"File is not readable: {file_path}")
            return False, errors
            
        # Try to read the header
        try:
            df_header = pd.read_csv(file_path, nrows=0)
        except Exception as e:
            errors.append(f"Cannot read CSV file: {str(e)}")
            return False, errors
            
        # Check if all required columns are present
        missing_columns = set(REQUIRED_COLUMNS) - set(df_header.columns)
        if missing_columns:
            errors.append(f"Missing required columns: {list(missing_columns)}")
            
        # Check for extra columns (warning, not error)
        extra_columns = set(df_header.columns) - set(REQUIRED_COLUMNS)
        if extra_columns:
            logger.warning(f"Extra columns found (will be ignored): {list(extra_columns)}")
            
        # Try to read a few rows to validate basic structure
        try:
            sample_df = pd.read_csv(file_path, nrows=5)
            if len(sample_df) == 0:
                errors.append("CSV file appears to be empty (no data rows)")
        except Exception as e:
            errors.append(f"Cannot read CSV data rows: {str(e)}")
            
    except Exception as e:
        errors.append(f"Unexpected error during validation: {str(e)}")
        
    return len(errors) == 0, errors


def validate_data_integrity(df: pd.DataFrame) -> Tuple[bool, List[str], pd.DataFrame]:
    """
    Validate the integrity of loaded data and clean it.
    
    Args:
        df: DataFrame to validate
        
    Returns:
        Tuple of (is_valid, list_of_warnings, cleaned_dataframe)
    """
    warnings = []
    df_clean = df.copy()
    original_rows = len(df_clean)
    
    # Validate timestamp column
    try:
        df_clean['timestamp'] = pd.to_datetime(df_clean['timestamp'], errors='coerce')
        invalid_timestamps = df_clean['timestamp'].isna().sum()
        if invalid_timestamps > 0:
            warnings.append(f"Found {invalid_timestamps} invalid timestamps, will be dropped")
            df_clean = df_clean.dropna(subset=['timestamp'])
    except Exception as e:
        warnings.append(f"Error processing timestamps: {str(e)}")
        
    # Validate numeric columns
    numeric_columns = ['amount_stolen', 'complainant_lat', 'complainant_lon', 
                      'withdrawal_lat', 'withdrawal_lon']
    
    for col in numeric_columns:
        if col in df_clean.columns:
            # Convert to numeric, invalid values become NaN
            df_clean[col] = pd.to_numeric(df_clean[col], errors='coerce')
            invalid_count = df_clean[col].isna().sum()
            if invalid_count > 0:
                warnings.append(f"Found {invalid_count} invalid values in {col}")
                
    # Validate geographic coordinates
    lat_columns = ['complainant_lat', 'withdrawal_lat']
    lon_columns = ['complainant_lon', 'withdrawal_lon']
    
    for lat_col in lat_columns:
        if lat_col in df_clean.columns:
            invalid_lat = ~df_clean[lat_col].between(INDIA_LAT_BOUNDS[0], INDIA_LAT_BOUNDS[1])
            invalid_count = invalid_lat.sum()
            if invalid_count > 0:
                warnings.append(f"Found {invalid_count} latitude values outside India bounds in {lat_col}")
                
    for lon_col in lon_columns:
        if lon_col in df_clean.columns:
            invalid_lon = ~df_clean[lon_col].between(INDIA_LON_BOUNDS[0], INDIA_LON_BOUNDS[1])
            invalid_count = invalid_lon.sum()
            if invalid_count > 0:
                warnings.append(f"Found {invalid_count} longitude values outside India bounds in {lon_col}")
    
    # Validate categorical columns
    if 'city' in df_clean.columns:
        invalid_cities = ~df_clean['city'].isin(VALID_CITIES)
        invalid_count = invalid_cities.sum()
        if invalid_count > 0:
            warnings.append(f"Found {invalid_count} invalid city values")
            unique_invalid = df_clean.loc[invalid_cities, 'city'].unique()
            warnings.append(f"Invalid cities: {list(unique_invalid)}")
            
    if 'crime_type' in df_clean.columns:
        invalid_crimes = ~df_clean['crime_type'].isin(VALID_CRIME_TYPES)
        invalid_count = invalid_crimes.sum()
        if invalid_count > 0:
            warnings.append(f"Found {invalid_count} invalid crime type values")
            unique_invalid = df_clean.loc[invalid_crimes, 'crime_type'].unique()
            warnings.append(f"Invalid crime types: {list(unique_invalid)}")
    
    # Validate amount_stolen ranges
    if 'amount_stolen' in df_clean.columns:
        negative_amounts = df_clean['amount_stolen'] < 0
        if negative_amounts.sum() > 0:
            warnings.append(f"Found {negative_amounts.sum()} negative amounts, will be set to 0")
            df_clean.loc[negative_amounts, 'amount_stolen'] = 0
            
        very_large_amounts = df_clean['amount_stolen'] > 10000000  # 1 crore
        if very_large_amounts.sum() > 0:
            warnings.append(f"Found {very_large_amounts.sum()} suspiciously large amounts (>1 crore)")
    
    # Drop rows with critical missing data
    critical_columns = ['timestamp', 'complainant_lat', 'complainant_lon', 
                       'withdrawal_lat', 'withdrawal_lon']
    before_drop = len(df_clean)
    df_clean = df_clean.dropna(subset=critical_columns)
    after_drop = len(df_clean)
    
    if before_drop != after_drop:
        warnings.append(f"Dropped {before_drop - after_drop} rows with missing critical data")
    
    final_rows = len(df_clean)
    data_loss_pct = ((original_rows - final_rows) / original_rows) * 100 if original_rows > 0 else 0
    
    if data_loss_pct > 10:
        warnings.append(f"WARNING: Lost {data_loss_pct:.1f}% of data during cleaning")
    
    is_valid = final_rows > 0 and data_loss_pct < 50  # Consider invalid if >50% data loss
    
    return is_valid, warnings, df_clean


def load_cybercrime_data(file_path: str, validate: bool = True) -> Tuple[Optional[pd.DataFrame], List[str]]:
    """
    Load cybercrime complaint data with validation and error handling.
    
    Args:
        file_path: Path to the CSV file to load
        validate: Whether to perform data validation and cleaning
        
    Returns:
        Tuple of (dataframe or None, list_of_messages)
    """
    messages = []
    
    try:
        # First validate file structure
        if validate:
            is_valid_structure, structure_errors = validate_csv_structure(file_path)
            if not is_valid_structure:
                messages.extend([f"Structure validation failed: {err}" for err in structure_errors])
                return None, messages
            messages.append("CSV structure validation passed")
        
        # Load the data
        logger.info(f"Loading data from {file_path}")
        df = pd.read_csv(file_path)
        
        if len(df) == 0:
            messages.append("ERROR: CSV file contains no data rows")
            return None, messages
            
        messages.append(f"Successfully loaded {len(df)} rows from {file_path}")
        
        # Validate and clean data if requested
        if validate:
            is_valid_data, warnings, df_clean = validate_data_integrity(df)
            messages.extend(warnings)
            
            if not is_valid_data:
                messages.append("ERROR: Data validation failed - too much invalid data")
                return None, messages
                
            messages.append(f"Data validation completed - {len(df_clean)} valid rows remaining")
            return df_clean, messages
        else:
            return df, messages
            
    except FileNotFoundError:
        messages.append(f"ERROR: File not found: {file_path}")
        return None, messages
    except pd.errors.EmptyDataError:
        messages.append(f"ERROR: CSV file is empty: {file_path}")
        return None, messages
    except pd.errors.ParserError as e:
        messages.append(f"ERROR: CSV parsing failed: {str(e)}")
        return None, messages
    except Exception as e:
        messages.append(f"ERROR: Unexpected error loading data: {str(e)}")
        return None, messages


def get_data_summary(df: pd.DataFrame) -> Dict[str, Any]:
    """
    Generate a summary of the loaded data.
    
    Args:
        df: DataFrame to summarize
        
    Returns:
        Dictionary containing data summary statistics
    """
    if df is None or len(df) == 0:
        return {"error": "No data to summarize"}
    
    summary = {
        "total_rows": len(df),
        "date_range": {
            "earliest": df['timestamp'].min().isoformat() if 'timestamp' in df.columns else "N/A",
            "latest": df['timestamp'].max().isoformat() if 'timestamp' in df.columns else "N/A"
        },
        "cities": df['city'].value_counts().to_dict() if 'city' in df.columns else {},
        "crime_types": df['crime_type'].value_counts().to_dict() if 'crime_type' in df.columns else {},
        "amount_stats": {
            "min": float(df['amount_stolen'].min()) if 'amount_stolen' in df.columns else 0,
            "max": float(df['amount_stolen'].max()) if 'amount_stolen' in df.columns else 0,
            "mean": float(df['amount_stolen'].mean()) if 'amount_stolen' in df.columns else 0,
            "median": float(df['amount_stolen'].median()) if 'amount_stolen' in df.columns else 0
        },
        "missing_data": df.isnull().sum().to_dict()
    }
    
    return summary


def load_fresh_data(primary_file: str = 'data/cybercrime_complaints_complex.csv', 
                   fallback_file: str = 'data/cybercrime_complaints.csv') -> Tuple[Optional[pd.DataFrame], List[str]]:
    """
    Load the most recent cybercrime data with fallback options.
    
    This function tries to load the primary file first, and falls back to the
    secondary file if the primary fails. This ensures the system can continue
    operating even if one data file is corrupted or missing.
    
    Args:
        primary_file: Primary CSV file to load
        fallback_file: Fallback CSV file if primary fails
        
    Returns:
        Tuple of (dataframe or None, list_of_messages)
    """
    all_messages = []
    
    # Try primary file first
    df, messages = load_cybercrime_data(primary_file, validate=True)
    all_messages.extend([f"Primary file: {msg}" for msg in messages])
    
    if df is not None:
        all_messages.append(f"Successfully loaded primary data file: {primary_file}")
        return df, all_messages
    
    # Try fallback file
    all_messages.append(f"Primary file failed, trying fallback: {fallback_file}")
    df, messages = load_cybercrime_data(fallback_file, validate=True)
    all_messages.extend([f"Fallback file: {msg}" for msg in messages])
    
    if df is not None:
        all_messages.append(f"Successfully loaded fallback data file: {fallback_file}")
        return df, all_messages
    
    # Both files failed
    all_messages.append("ERROR: Both primary and fallback data files failed to load")
    return None, all_messages


# Example usage and testing functions
if __name__ == "__main__":
    print("Testing data validation and loading utilities...")
    
    # Test loading with validation
    df, messages = load_fresh_data()
    
    print("\nLoad Results:")
    for msg in messages:
        print(f"  {msg}")
    
    if df is not None:
        print(f"\nData Summary:")
        summary = get_data_summary(df)
        for key, value in summary.items():
            print(f"  {key}: {value}")
    else:
        print("\nFailed to load any data files.")