#!/usr/bin/env python3
"""
Simple command-line interface for controlling the data streaming service.

This script provides easy-to-use commands for starting, stopping, and monitoring
the cybercrime data streaming service.
"""

import sys
import json
import argparse
from streaming_manager import StreamingManager


def print_status(status):
    """Print streaming status in a readable format."""
    print("\n=== Streaming Status ===")
    print(f"Running: {'Yes' if status.get('is_running', False) else 'No'}")
    
    if status.get('start_time'):
        print(f"Started: {status['start_time']}")
    
    if status.get('uptime_seconds'):
        uptime = status['uptime_seconds']
        hours = int(uptime // 3600)
        minutes = int((uptime % 3600) // 60)
        seconds = int(uptime % 60)
        print(f"Uptime: {hours:02d}:{minutes:02d}:{seconds:02d}")
    
    if status.get('complaints_generated'):
        print(f"Complaints Generated: {status['complaints_generated']}")
    
    if status.get('last_error'):
        print(f"Last Error: {status['last_error']}")


def print_statistics(stats):
    """Print streaming statistics in a readable format."""
    print("\n=== Streaming Statistics ===")
    print(f"Running: {'Yes' if stats.get('is_running', False) else 'No'}")
    
    if 'file_info' in stats:
        file_info = stats['file_info']
        print(f"Data File Size: {file_info.get('size_mb', 0):.2f} MB")
        print(f"Estimated Records: {file_info.get('estimated_records', 'unknown')}")
        if file_info.get('last_modified'):
            print(f"Last Modified: {file_info['last_modified']}")
    
    if 'uptime' in stats:
        uptime_info = stats['uptime']
        print(f"Uptime: {uptime_info.get('human_readable', 'unknown')}")


def main():
    """Main CLI function."""
    parser = argparse.ArgumentParser(
        description="Control the cybercrime data streaming service",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  %(prog)s start                    # Start streaming in thread mode
  %(prog)s start --process          # Start streaming as separate process
  %(prog)s stop                     # Stop streaming
  %(prog)s status                   # Show current status
  %(prog)s stats                    # Show detailed statistics
  %(prog)s restart                  # Restart streaming
  %(prog)s config --show            # Show current configuration
  %(prog)s config --set min_delay_seconds=3 max_delay_seconds=8
        """
    )
    
    parser.add_argument('--config', default='streamer_config.json',
                       help='Configuration file path (default: streamer_config.json)')
    
    subparsers = parser.add_subparsers(dest='command', help='Available commands')
    
    # Start command
    start_parser = subparsers.add_parser('start', help='Start the streaming service')
    start_parser.add_argument('--process', action='store_true',
                             help='Start as separate process instead of thread')
    
    # Stop command
    subparsers.add_parser('stop', help='Stop the streaming service')
    
    # Status command
    subparsers.add_parser('status', help='Show streaming status')
    
    # Statistics command
    subparsers.add_parser('stats', help='Show streaming statistics')
    
    # Restart command
    restart_parser = subparsers.add_parser('restart', help='Restart the streaming service')
    restart_parser.add_argument('--process', action='store_true',
                               help='Restart as separate process instead of thread')
    
    # Config command
    config_parser = subparsers.add_parser('config', help='Manage configuration')
    config_group = config_parser.add_mutually_exclusive_group(required=True)
    config_group.add_argument('--show', action='store_true',
                             help='Show current configuration')
    config_group.add_argument('--validate', action='store_true',
                             help='Validate current configuration')
    config_group.add_argument('--set', nargs='+',
                             help='Set configuration values (key=value pairs)')
    
    args = parser.parse_args()
    
    if not args.command:
        parser.print_help()
        return 1
    
    # Initialize manager
    try:
        manager = StreamingManager(args.config)
    except Exception as e:
        print(f"Error initializing streaming manager: {e}")
        return 1
    
    # Execute command
    try:
        if args.command == 'start':
            if manager.is_running():
                print("Streaming is already running")
                return 1
            
            mode = 'process' if getattr(args, 'process', False) else 'thread'
            print(f"Starting streaming service in {mode} mode...")
            
            if mode == 'process':
                success = manager.start_streaming_process()
            else:
                success = manager.start_streaming_thread()
            
            if success:
                print("Streaming started successfully")
                return 0
            else:
                print("Failed to start streaming")
                return 1
        
        elif args.command == 'stop':
            if not manager.is_running():
                print("Streaming is not running")
                return 1
            
            print("Stopping streaming service...")
            if manager.stop_streaming():
                print("Streaming stopped successfully")
                return 0
            else:
                print("Failed to stop streaming")
                return 1
        
        elif args.command == 'status':
            status = manager.get_status()
            print_status(status)
            return 0
        
        elif args.command == 'stats':
            stats = manager.get_statistics()
            print_statistics(stats)
            return 0
        
        elif args.command == 'restart':
            mode = 'process' if getattr(args, 'process', False) else 'thread'
            print(f"Restarting streaming service in {mode} mode...")
            
            if manager.restart_streaming(mode):
                print("Streaming restarted successfully")
                return 0
            else:
                print("Failed to restart streaming")
                return 1
        
        elif args.command == 'config':
            if args.show:
                config = manager.get_config()
                if config:
                    print("\n=== Current Configuration ===")
                    print(json.dumps(config, indent=2))
                else:
                    print("Failed to get configuration")
                    return 1
            
            elif args.validate:
                is_valid, errors = manager.validate_config()
                if is_valid:
                    print("Configuration is valid")
                    return 0
                else:
                    print("Configuration validation failed:")
                    for error in errors:
                        print(f"  - {error}")
                    return 1
            
            elif args.set:
                updates = {}
                for item in args.set:
                    if '=' not in item:
                        print(f"Invalid format: {item}. Use key=value")
                        return 1
                    
                    key, value = item.split('=', 1)
                    
                    # Try to parse as JSON, fallback to string
                    try:
                        updates[key] = json.loads(value)
                    except json.JSONDecodeError:
                        updates[key] = value
                
                if manager.update_config(updates):
                    print("Configuration updated successfully")
                    if manager.is_running():
                        print("Note: Restart streaming for changes to take effect")
                    return 0
                else:
                    print("Failed to update configuration")
                    return 1
        
        else:
            print(f"Unknown command: {args.command}")
            return 1
    
    except KeyboardInterrupt:
        print("\nOperation cancelled by user")
        return 1
    except Exception as e:
        print(f"Error executing command: {e}")
        return 1


if __name__ == "__main__":
    exit_code = main()
    sys.exit(exit_code)