"""
Data streaming management utilities for the cybercrime data streamer.

This module provides utilities to start, stop, monitor, and configure the data
streaming service. It includes both programmatic APIs and command-line tools.
"""

import os
import json
import time
import signal
import subprocess
import threading
from datetime import datetime, timedelta
from typing import Dict, Any, Optional, List
import logging
from data_streamer import DataStreamer, StreamerConfig

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class StreamingManager:
    """Manager for controlling and monitoring data streaming processes."""
    
    def __init__(self, config_file: str = 'streamer_config.json'):
        self.config_file = config_file
        self.streamer_process = None
        self.streamer_thread = None
        self.streamer_instance = None
        self.status_file = 'streamer_status.json'
        
    def create_default_config(self) -> bool:
        """Create a default configuration file."""
        try:
            config = StreamerConfig(self.config_file)
            logger.info(f"Default configuration created at {self.config_file}")
            return True
        except Exception as e:
            logger.error(f"Error creating default config: {e}")
            return False
    
    def update_config(self, updates: Dict[str, Any]) -> bool:
        """Update streaming configuration."""
        try:
            config = StreamerConfig(self.config_file)
            success = config.update_config(updates)
            if success:
                logger.info("Configuration updated successfully")
                # If streamer is running, log that restart is needed
                if self.is_running():
                    logger.warning("Configuration updated. Restart streamer for changes to take effect.")
            return success
        except Exception as e:
            logger.error(f"Error updating config: {e}")
            return False
    
    def get_config(self) -> Optional[Dict[str, Any]]:
        """Get current configuration."""
        try:
            config = StreamerConfig(self.config_file)
            return config.config
        except Exception as e:
            logger.error(f"Error getting config: {e}")
            return None
    
    def validate_config(self) -> tuple[bool, List[str]]:
        """Validate current configuration."""
        try:
            config = StreamerConfig(self.config_file)
            return config.validate_config()
        except Exception as e:
            logger.error(f"Error validating config: {e}")
            return False, [str(e)]
    
    def start_streaming_thread(self) -> bool:
        """Start streaming in a separate thread."""
        try:
            if self.is_running():
                logger.warning("Streaming is already running")
                return False
            
            # Validate configuration first
            is_valid, errors = self.validate_config()
            if not is_valid:
                logger.error("Configuration validation failed:")
                for error in errors:
                    logger.error(f"  - {error}")
                return False
            
            # Create streamer instance
            self.streamer_instance = DataStreamer(self.config_file)
            
            # Start in thread
            self.streamer_thread = threading.Thread(
                target=self.streamer_instance.start_streaming,
                daemon=True
            )
            self.streamer_thread.start()
            
            # Save status
            self._save_status({
                'is_running': True,
                'start_time': datetime.now().isoformat(),
                'pid': os.getpid(),
                'mode': 'thread'
            })
            
            logger.info("Streaming started in thread mode")
            return True
            
        except Exception as e:
            logger.error(f"Error starting streaming thread: {e}")
            return False
    
    def start_streaming_process(self) -> bool:
        """Start streaming as a separate process."""
        try:
            if self.is_running():
                logger.warning("Streaming is already running")
                return False
            
            # Validate configuration first
            is_valid, errors = self.validate_config()
            if not is_valid:
                logger.error("Configuration validation failed:")
                for error in errors:
                    logger.error(f"  - {error}")
                return False
            
            # Start as subprocess
            script_path = os.path.join(os.path.dirname(__file__), 'data_streamer.py')
            self.streamer_process = subprocess.Popen(
                ['python', script_path],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                cwd=os.path.dirname(__file__)
            )
            
            # Save status
            self._save_status({
                'is_running': True,
                'start_time': datetime.now().isoformat(),
                'pid': self.streamer_process.pid,
                'mode': 'process'
            })
            
            logger.info(f"Streaming started as process (PID: {self.streamer_process.pid})")
            return True
            
        except Exception as e:
            logger.error(f"Error starting streaming process: {e}")
            return False
    
    def stop_streaming(self) -> bool:
        """Stop the streaming service."""
        try:
            stopped = False
            
            # Stop thread mode
            if self.streamer_instance and self.streamer_thread:
                self.streamer_instance.stop_streaming()
                self.streamer_thread.join(timeout=10)
                if not self.streamer_thread.is_alive():
                    logger.info("Streaming thread stopped successfully")
                    stopped = True
                else:
                    logger.warning("Streaming thread did not stop gracefully")
            
            # Stop process mode
            if self.streamer_process:
                try:
                    self.streamer_process.terminate()
                    self.streamer_process.wait(timeout=10)
                    logger.info("Streaming process terminated successfully")
                    stopped = True
                except subprocess.TimeoutExpired:
                    logger.warning("Process did not terminate gracefully, killing...")
                    self.streamer_process.kill()
                    self.streamer_process.wait()
                    stopped = True
            
            # Clear status
            if stopped:
                self._save_status({
                    'is_running': False,
                    'stop_time': datetime.now().isoformat()
                })
                
                # Reset instance variables
                self.streamer_instance = None
                self.streamer_thread = None
                self.streamer_process = None
            
            return stopped
            
        except Exception as e:
            logger.error(f"Error stopping streaming: {e}")
            return False
    
    def is_running(self) -> bool:
        """Check if streaming is currently running."""
        try:
            # Check thread mode
            if self.streamer_thread and self.streamer_thread.is_alive():
                return True
            
            # Check process mode
            if self.streamer_process and self.streamer_process.poll() is None:
                return True
            
            # Check status file
            status = self._load_status()
            if status and status.get('is_running', False):
                # Verify the process is actually running
                pid = status.get('pid')
                if pid and self._is_process_running(pid):
                    return True
                else:
                    # Process is dead, update status
                    self._save_status({'is_running': False})
            
            return False
            
        except Exception as e:
            logger.error(f"Error checking running status: {e}")
            return False
    
    def get_status(self) -> Dict[str, Any]:
        """Get detailed streaming status."""
        try:
            status = {
                'is_running': self.is_running(),
                'timestamp': datetime.now().isoformat()
            }
            
            # Add streamer instance status if available
            if self.streamer_instance:
                streamer_status = self.streamer_instance.get_status()
                status.update(streamer_status)
            
            # Add status file information
            file_status = self._load_status()
            if file_status:
                status.update(file_status)
            
            # Add configuration information
            config = self.get_config()
            if config:
                status['config'] = config
            
            return status
            
        except Exception as e:
            logger.error(f"Error getting status: {e}")
            return {'error': str(e), 'timestamp': datetime.now().isoformat()}
    
    def get_statistics(self) -> Dict[str, Any]:
        """Get streaming statistics and metrics."""
        try:
            stats = {
                'timestamp': datetime.now().isoformat(),
                'is_running': self.is_running()
            }
            
            # Get file statistics
            config = self.get_config()
            if config:
                target_file = config.get('target_csv_file')
                if target_file and os.path.exists(target_file):
                    file_stats = os.stat(target_file)
                    stats['file_info'] = {
                        'size_bytes': file_stats.st_size,
                        'size_mb': file_stats.st_size / (1024 * 1024),
                        'last_modified': datetime.fromtimestamp(file_stats.st_mtime).isoformat()
                    }
                    
                    # Count lines in file (approximate record count)
                    try:
                        with open(target_file, 'r') as f:
                            line_count = sum(1 for _ in f)
                        stats['file_info']['estimated_records'] = max(0, line_count - 1)  # Subtract header
                    except Exception:
                        stats['file_info']['estimated_records'] = 'unknown'
            
            # Get runtime statistics
            status = self._load_status()
            if status and status.get('start_time'):
                try:
                    start_time = datetime.fromisoformat(status['start_time'])
                    uptime = datetime.now() - start_time
                    stats['uptime'] = {
                        'seconds': uptime.total_seconds(),
                        'human_readable': str(uptime)
                    }
                except Exception:
                    pass
            
            return stats
            
        except Exception as e:
            logger.error(f"Error getting statistics: {e}")
            return {'error': str(e), 'timestamp': datetime.now().isoformat()}
    
    def restart_streaming(self, mode: str = 'thread') -> bool:
        """Restart the streaming service."""
        try:
            logger.info("Restarting streaming service...")
            
            # Stop current streaming
            if self.is_running():
                if not self.stop_streaming():
                    logger.error("Failed to stop current streaming")
                    return False
                
                # Wait a moment for cleanup
                time.sleep(2)
            
            # Start streaming in specified mode
            if mode == 'process':
                return self.start_streaming_process()
            else:
                return self.start_streaming_thread()
                
        except Exception as e:
            logger.error(f"Error restarting streaming: {e}")
            return False
    
    def _save_status(self, status: Dict[str, Any]) -> None:
        """Save status to file."""
        try:
            with open(self.status_file, 'w') as f:
                json.dump(status, f, indent=2)
        except Exception as e:
            logger.error(f"Error saving status: {e}")
    
    def _load_status(self) -> Optional[Dict[str, Any]]:
        """Load status from file."""
        try:
            if os.path.exists(self.status_file):
                with open(self.status_file, 'r') as f:
                    return json.load(f)
        except Exception as e:
            logger.error(f"Error loading status: {e}")
        return None
    
    def _is_process_running(self, pid: int) -> bool:
        """Check if a process with given PID is running."""
        try:
            os.kill(pid, 0)
            return True
        except OSError:
            return False


# Command-line interface functions
def cli_start(args):
    """CLI command to start streaming."""
    manager = StreamingManager(args.config)
    
    mode = getattr(args, 'mode', 'thread')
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


def cli_stop(args):
    """CLI command to stop streaming."""
    manager = StreamingManager(args.config)
    
    if manager.stop_streaming():
        print("Streaming stopped successfully")
        return 0
    else:
        print("Failed to stop streaming")
        return 1


def cli_status(args):
    """CLI command to show streaming status."""
    manager = StreamingManager(args.config)
    
    status = manager.get_status()
    print(json.dumps(status, indent=2))
    return 0


def cli_stats(args):
    """CLI command to show streaming statistics."""
    manager = StreamingManager(args.config)
    
    stats = manager.get_statistics()
    print(json.dumps(stats, indent=2))
    return 0


def cli_restart(args):
    """CLI command to restart streaming."""
    manager = StreamingManager(args.config)
    
    mode = getattr(args, 'mode', 'thread')
    if manager.restart_streaming(mode):
        print("Streaming restarted successfully")
        return 0
    else:
        print("Failed to restart streaming")
        return 1


def cli_config(args):
    """CLI command to manage configuration."""
    manager = StreamingManager(args.config)
    
    if hasattr(args, 'show') and args.show:
        config = manager.get_config()
        if config:
            print(json.dumps(config, indent=2))
        return 0
    
    if hasattr(args, 'validate') and args.validate:
        is_valid, errors = manager.validate_config()
        if is_valid:
            print("Configuration is valid")
            return 0
        else:
            print("Configuration validation failed:")
            for error in errors:
                print(f"  - {error}")
            return 1
    
    if hasattr(args, 'set') and args.set:
        # Parse key=value pairs
        updates = {}
        for item in args.set:
            if '=' in item:
                key, value = item.split('=', 1)
                # Try to parse as JSON, fallback to string
                try:
                    updates[key] = json.loads(value)
                except json.JSONDecodeError:
                    updates[key] = value
        
        if updates:
            if manager.update_config(updates):
                print("Configuration updated successfully")
                return 0
            else:
                print("Failed to update configuration")
                return 1
    
    print("No configuration action specified")
    return 1


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description="Data Streaming Management Utility")
    parser.add_argument('--config', default='streamer_config.json', 
                       help='Configuration file path')
    
    subparsers = parser.add_subparsers(dest='command', help='Available commands')
    
    # Start command
    start_parser = subparsers.add_parser('start', help='Start streaming')
    start_parser.add_argument('--mode', choices=['thread', 'process'], default='thread',
                             help='Streaming mode')
    start_parser.set_defaults(func=cli_start)
    
    # Stop command
    stop_parser = subparsers.add_parser('stop', help='Stop streaming')
    stop_parser.set_defaults(func=cli_stop)
    
    # Status command
    status_parser = subparsers.add_parser('status', help='Show streaming status')
    status_parser.set_defaults(func=cli_status)
    
    # Statistics command
    stats_parser = subparsers.add_parser('stats', help='Show streaming statistics')
    stats_parser.set_defaults(func=cli_stats)
    
    # Restart command
    restart_parser = subparsers.add_parser('restart', help='Restart streaming')
    restart_parser.add_argument('--mode', choices=['thread', 'process'], default='thread',
                               help='Streaming mode')
    restart_parser.set_defaults(func=cli_restart)
    
    # Config command
    config_parser = subparsers.add_parser('config', help='Manage configuration')
    config_group = config_parser.add_mutually_exclusive_group()
    config_group.add_argument('--show', action='store_true', help='Show current configuration')
    config_group.add_argument('--validate', action='store_true', help='Validate configuration')
    config_group.add_argument('--set', nargs='+', help='Set configuration values (key=value)')
    config_parser.set_defaults(func=cli_config)
    
    args = parser.parse_args()
    
    if hasattr(args, 'func'):
        exit_code = args.func(args)
        exit(exit_code)
    else:
        parser.print_help()
        exit(1)