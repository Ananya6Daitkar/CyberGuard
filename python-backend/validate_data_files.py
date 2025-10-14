#!/usr/bin/env python3
"""
Simple data file validation script that works without pandas dependencies.
This script performs basic validation of CSV files to ensure they meet
the requirements for the cybercrime data processing system.
"""

import csv
import os
from datetime import datetime
from typing import List, Tuple, Dict, Any


def validate_csv_file(file_path: str) -> Tuple[bool, List[str]]:
    """
    Validate a CSV file for basic structure and data integrity.
    
    Args:
        file_path: Path to the CSV file
        
    Returns:
        Tuple of (is_valid, list_of_messages)
    """
    messages = []
    
    # Check file existence
    if not os.path.exists(file_path):
        messages.append(f"ERROR: File not found: {file_path}")
        return False, messages
    
    # Check file readability
    if not os.access(file_path, os.R_OK):
        messages.append(f"ERROR: File is not readable: {file_path}")
        return False, messages
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            reader = csv.reader(f)
            
            # Validate header
            try:
                header = next(reader)
            except StopIteration:
                messages.append("ERROR: File is empty")
                return False, messages
            
            expected_columns = [
                'timestamp', 'city', 'crime_type', 'amount_stolen',
                'complainant_lat', 'complainant_lon', 'withdrawal_lat', 'withdrawal_lon'
            ]
            
            if header != expected_columns:
                messages.append(f"ERROR: Header mismatch")
                messages.append(f"  Expected: {expected_columns}")
                messages.append(f"  Found: {header}")
                return False, messages
            
            messages.append("✓ Header validation passed")
            
            # Validate data rows
            row_count = 0
            error_count = 0
            sample_errors = []
            
            for row_num, row in enumerate(reader, start=2):  # Start at 2 (header is row 1)
                row_count += 1
                
                # Check row length
                if len(row) != len(expected_columns):
                    error_count += 1
                    if len(sample_errors) < 5:  # Keep only first 5 errors
                        sample_errors.append(f"Row {row_num}: Expected {len(expected_columns)} columns, got {len(row)}")
                    continue
                
                # Basic data validation for first 100 rows (performance)
                if row_count <= 100:
                    # Validate timestamp format
                    try:
                        datetime.strptime(row[0], '%Y-%m-%d %H:%M:%S')
                    except ValueError:
                        error_count += 1
                        if len(sample_errors) < 5:
                            sample_errors.append(f"Row {row_num}: Invalid timestamp format: {row[0]}")
                    
                    # Validate numeric fields
                    numeric_indices = [3, 4, 5, 6, 7]  # amount_stolen and coordinates
                    for idx in numeric_indices:
                        try:
                            float(row[idx])
                        except ValueError:
                            error_count += 1
                            if len(sample_errors) < 5:
                                sample_errors.append(f"Row {row_num}: Invalid numeric value in column {header[idx]}: {row[idx]}")
            
            messages.append(f"✓ Found {row_count} data rows")
            
            if error_count > 0:
                messages.append(f"⚠ Found {error_count} data errors")
                messages.extend(sample_errors)
                if error_count > len(sample_errors):
                    messages.append(f"... and {error_count - len(sample_errors)} more errors")
            else:
                messages.append("✓ No data errors found in sample")
            
            # Consider file valid if we have data and errors are less than 10%
            error_rate = (error_count / row_count) * 100 if row_count > 0 else 100
            is_valid = row_count > 0 and error_rate < 10
            
            if not is_valid:
                if row_count == 0:
                    messages.append("ERROR: No data rows found")
                else:
                    messages.append(f"ERROR: Too many errors ({error_rate:.1f}% error rate)")
            
            return is_valid, messages
            
    except Exception as e:
        messages.append(f"ERROR: Exception during validation: {str(e)}")
        return False, messages


def main():
    """Main validation function."""
    print("=== CSV Data File Validation ===\n")
    
    files_to_validate = [
        'data/cybercrime_complaints.csv',
        'data/cybercrime_complaints_complex.csv'
    ]
    
    all_valid = True
    
    for file_path in files_to_validate:
        print(f"Validating: {file_path}")
        print("-" * 50)
        
        is_valid, messages = validate_csv_file(file_path)
        
        for message in messages:
            print(message)
        
        if is_valid:
            print("✅ VALIDATION PASSED\n")
        else:
            print("❌ VALIDATION FAILED\n")
            all_valid = False
    
    print("=== Summary ===")
    if all_valid:
        print("✅ All data files passed validation")
        print("The CSV files are ready for use with the ML pipeline.")
    else:
        print("❌ Some data files failed validation")
        print("Please fix the issues before proceeding.")
    
    return all_valid


if __name__ == "__main__":
    success = main()
    exit(0 if success else 1)