"""
Flask API endpoints for data streaming management.

This module provides REST API endpoints to control and monitor the data streaming
service from the web interface.
"""

from flask import Blueprint, jsonify, request
from streaming_manager import StreamingManager
import logging

logger = logging.getLogger(__name__)

# Create Blueprint for streaming API
streaming_bp = Blueprint('streaming', __name__, url_prefix='/api/streaming')

# Global streaming manager instance
streaming_manager = StreamingManager()


@streaming_bp.route('/status', methods=['GET'])
def get_streaming_status():
    """Get current streaming status."""
    try:
        status = streaming_manager.get_status()
        return jsonify({
            'success': True,
            'data': status
        })
    except Exception as e:
        logger.error(f"Error getting streaming status: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/statistics', methods=['GET'])
def get_streaming_statistics():
    """Get streaming statistics and metrics."""
    try:
        stats = streaming_manager.get_statistics()
        return jsonify({
            'success': True,
            'data': stats
        })
    except Exception as e:
        logger.error(f"Error getting streaming statistics: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/start', methods=['POST'])
def start_streaming():
    """Start the streaming service."""
    try:
        data = request.get_json() or {}
        mode = data.get('mode', 'thread')
        
        if mode not in ['thread', 'process']:
            return jsonify({
                'success': False,
                'error': 'Invalid mode. Must be "thread" or "process"'
            }), 400
        
        if streaming_manager.is_running():
            return jsonify({
                'success': False,
                'error': 'Streaming is already running'
            }), 409
        
        if mode == 'process':
            success = streaming_manager.start_streaming_process()
        else:
            success = streaming_manager.start_streaming_thread()
        
        if success:
            return jsonify({
                'success': True,
                'message': f'Streaming started in {mode} mode'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to start streaming'
            }), 500
            
    except Exception as e:
        logger.error(f"Error starting streaming: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/stop', methods=['POST'])
def stop_streaming():
    """Stop the streaming service."""
    try:
        if not streaming_manager.is_running():
            return jsonify({
                'success': False,
                'error': 'Streaming is not running'
            }), 409
        
        success = streaming_manager.stop_streaming()
        
        if success:
            return jsonify({
                'success': True,
                'message': 'Streaming stopped successfully'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to stop streaming'
            }), 500
            
    except Exception as e:
        logger.error(f"Error stopping streaming: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/restart', methods=['POST'])
def restart_streaming():
    """Restart the streaming service."""
    try:
        data = request.get_json() or {}
        mode = data.get('mode', 'thread')
        
        if mode not in ['thread', 'process']:
            return jsonify({
                'success': False,
                'error': 'Invalid mode. Must be "thread" or "process"'
            }), 400
        
        success = streaming_manager.restart_streaming(mode)
        
        if success:
            return jsonify({
                'success': True,
                'message': f'Streaming restarted in {mode} mode'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to restart streaming'
            }), 500
            
    except Exception as e:
        logger.error(f"Error restarting streaming: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/config', methods=['GET'])
def get_streaming_config():
    """Get current streaming configuration."""
    try:
        config = streaming_manager.get_config()
        
        if config:
            return jsonify({
                'success': True,
                'data': config
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to get configuration'
            }), 500
            
    except Exception as e:
        logger.error(f"Error getting streaming config: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/config', methods=['PUT'])
def update_streaming_config():
    """Update streaming configuration."""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No configuration data provided'
            }), 400
        
        # Validate configuration before updating
        is_valid, errors = streaming_manager.validate_config()
        if not is_valid:
            return jsonify({
                'success': False,
                'error': 'Current configuration is invalid',
                'validation_errors': errors
            }), 400
        
        success = streaming_manager.update_config(data)
        
        if success:
            # Check if restart is needed
            restart_needed = streaming_manager.is_running()
            
            response = {
                'success': True,
                'message': 'Configuration updated successfully'
            }
            
            if restart_needed:
                response['warning'] = 'Streaming service needs to be restarted for changes to take effect'
            
            return jsonify(response)
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to update configuration'
            }), 500
            
    except Exception as e:
        logger.error(f"Error updating streaming config: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@streaming_bp.route('/config/validate', methods=['POST'])
def validate_streaming_config():
    """Validate current streaming configuration."""
    try:
        is_valid, errors = streaming_manager.validate_config()
        
        return jsonify({
            'success': True,
            'data': {
                'is_valid': is_valid,
                'errors': errors
            }
        })
        
    except Exception as e:
        logger.error(f"Error validating streaming config: {e}")
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


# Health check endpoint
@streaming_bp.route('/health', methods=['GET'])
def streaming_health():
    """Health check for streaming service."""
    try:
        is_running = streaming_manager.is_running()
        config = streaming_manager.get_config()
        
        health_status = {
            'service': 'streaming',
            'status': 'healthy' if config else 'unhealthy',
            'is_running': is_running,
            'timestamp': streaming_manager.get_status().get('timestamp')
        }
        
        status_code = 200 if config else 503
        
        return jsonify({
            'success': True,
            'data': health_status
        }), status_code
        
    except Exception as e:
        logger.error(f"Error checking streaming health: {e}")
        return jsonify({
            'success': False,
            'error': str(e),
            'data': {
                'service': 'streaming',
                'status': 'unhealthy'
            }
        }), 503


# Error handlers
@streaming_bp.errorhandler(404)
def streaming_not_found(error):
    """Handle 404 errors for streaming endpoints."""
    return jsonify({
        'success': False,
        'error': 'Streaming endpoint not found'
    }), 404


@streaming_bp.errorhandler(405)
def streaming_method_not_allowed(error):
    """Handle 405 errors for streaming endpoints."""
    return jsonify({
        'success': False,
        'error': 'Method not allowed for streaming endpoint'
    }), 405


def register_streaming_api(app):
    """Register streaming API blueprint with Flask app."""
    app.register_blueprint(streaming_bp)
    logger.info("Streaming API endpoints registered")


# Example usage for testing
if __name__ == "__main__":
    from flask import Flask
    
    app = Flask(__name__)
    register_streaming_api(app)
    
    print("Starting streaming API test server...")
    print("Available endpoints:")
    print("  GET  /api/streaming/status")
    print("  GET  /api/streaming/statistics")
    print("  POST /api/streaming/start")
    print("  POST /api/streaming/stop")
    print("  POST /api/streaming/restart")
    print("  GET  /api/streaming/config")
    print("  PUT  /api/streaming/config")
    print("  POST /api/streaming/config/validate")
    print("  GET  /api/streaming/health")
    
    app.run(debug=True, port=5001)