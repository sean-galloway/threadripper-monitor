#!/usr/bin/env python3
"""
Fixed Tornado web server for Threadripper Beast Monitor
Always provides data at REST endpoint regardless of WebSocket connections
"""

import json
import os
import asyncio
import tornado.web
import tornado.websocket
import tornado.ioloop
from tornado.web import StaticFileHandler
from .system_collector import SystemMonitor

class MetricsWebSocket(tornado.websocket.WebSocketHandler):
    """WebSocket handler for real-time metrics updates"""
    clients = set()
    
    def open(self):
        """Called when WebSocket connection is opened"""
        self.clients.add(self)
        print(f"✅ WebSocket client connected. Total clients: {len(self.clients)}")
        
        # Send initial data immediately
        monitor = SystemMonitor()
        metrics = monitor.collect_all_metrics()
        self.write_message(json.dumps(metrics))
    
    def on_close(self):
        """Called when WebSocket connection is closed"""
        self.clients.discard(self)
        print(f"❌ WebSocket client disconnected. Total clients: {len(self.clients)}")
    
    def on_message(self, message):
        """Handle incoming WebSocket messages (optional)"""
        try:
            data = json.loads(message)
            if data.get('type') == 'ping':
                self.write_message(json.dumps({'type': 'pong'}))
        except:
            pass
    
    @classmethod
    def broadcast_metrics(cls, metrics):
        """Broadcast metrics to all connected clients"""
        if cls.clients:
            message = json.dumps(metrics)
            for client in cls.clients.copy():  # Copy to avoid modification during iteration
                try:
                    client.write_message(message)
                except tornado.websocket.WebSocketClosedError:
                    cls.clients.discard(client)

class MetricsAPIHandler(tornado.web.RequestHandler):
    """REST API handler for metrics - ALWAYS provides data"""
    def set_default_headers(self):
        self.set_header("Access-Control-Allow-Origin", "*")
        self.set_header("Access-Control-Allow-Headers", "x-requested-with")
        self.set_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
    
    def get(self):
        """Get current metrics via HTTP - Always collect fresh data"""
        print("📡 REST API request received - collecting fresh metrics")
        
        try:
            monitor = SystemMonitor()
            metrics = monitor.collect_all_metrics()
            
            self.set_header('Content-Type', 'application/json')
            self.write(json.dumps(metrics, indent=2))
            
            print(f"✅ REST API served metrics: CPU {metrics.get('cpu', {}).get('usage', 'N/A')}%, "
                  f"Memory {metrics.get('memory', {}).get('percent', 'N/A')}%, "
                  f"GPU {metrics.get('gpu', {}).get('usage', 'N/A')}%")
                  
        except Exception as e:
            print(f"❌ Error collecting metrics for REST API: {e}")
            self.set_status(500)
            self.write(json.dumps({
                'error': 'Failed to collect metrics',
                'message': str(e),
                'timestamp': time.time()
            }))

class MainHandler(tornado.web.RequestHandler):
    """Serve the main dashboard page"""
    def get(self):
        static_path = os.path.join(os.path.dirname(__file__), '..', 'static')
        index_path = os.path.join(static_path, 'index.html')

        print(f"🏠 Serving dashboard from: {index_path}")

        try:
            with open(index_path, 'r') as f:
                content = f.read()
                self.set_header('Content-Type', 'text/html')
                self.write(content)
                print("✅ Successfully served dashboard")
        except FileNotFoundError:
            self.set_status(404)
            error_msg = f"❌ Dashboard not found at {index_path}. Make sure static/index.html exists."
            print(error_msg)
            self.write(error_msg)


def make_app():
    """Create and configure the Tornado application"""
    static_path = os.path.join(os.path.dirname(__file__), '..', 'static')
    static_path = os.path.abspath(static_path)  # Get absolute path

    print(f"📁 Static files path: {static_path}")
    print(f"📄 Files in static: {os.listdir(static_path) if os.path.exists(static_path) else 'PATH NOT FOUND'}")

    return tornado.web.Application([
        (r"/", MainHandler),
        (r"/ws", MetricsWebSocket),  # WebSocket endpoint
        (r"/api/metrics", MetricsAPIHandler),  # REST API - always provides data

        # Serve static files with explicit paths
        (r"/static/(.*)", StaticFileHandler, {"path": static_path}),
        (r"/css/(.*)", StaticFileHandler, {"path": os.path.join(static_path, "css")}),
        (r"/js/(.*)", StaticFileHandler, {"path": os.path.join(static_path, "js")}),
        (r"/images/(.*)", StaticFileHandler, {"path": os.path.join(static_path, "images")}),
    ],
    static_path=static_path,
    debug=os.getenv('DEBUG', 'false').lower() == 'true'
    )

async def periodic_metrics_broadcast():
    """Periodically collect and broadcast metrics to WebSocket clients"""
    monitor = SystemMonitor()
    
    while True:
        try:
            # Only broadcast to WebSocket clients if there are any
            if MetricsWebSocket.clients:
                print(f"📊 Broadcasting metrics to {len(MetricsWebSocket.clients)} WebSocket clients")
                metrics = monitor.collect_all_metrics()
                
                # Broadcast to all connected clients
                message = json.dumps(metrics)
                disconnected_clients = []
                
                for client in MetricsWebSocket.clients:
                    try:
                        client.write_message(message)
                    except tornado.websocket.WebSocketClosedError:
                        disconnected_clients.append(client)
                    except Exception as e:
                        print(f"⚠️ Error sending to WebSocket client: {e}")
                        disconnected_clients.append(client)
                
                # Remove disconnected clients
                for client in disconnected_clients:
                    MetricsWebSocket.clients.discard(client)
                    
            else:
                print("💤 No WebSocket clients connected, skipping broadcast (REST API still works)")
                
        except Exception as e:
            print(f"❌ Error in periodic broadcast: {e}")
        
        # Wait 2 seconds before next update
        await asyncio.sleep(2.0)

def main():
    """Main entry point"""
    import time
    
    port = int(os.getenv('MONITOR_PORT', 8080))
    host = os.getenv('MONITOR_HOST', '0.0.0.0')
    
    app = make_app()
    app.listen(port, address=host)
    
    print(f"🚀 Threadripper Beast Monitor (Fixed) running on http://{host}:{port}")
    print(f"📡 WebSocket endpoint: ws://{host}:{port}/ws")
    print(f"🔗 REST API: http://{host}:{port}/api/metrics")
    print(f"✅ REST API will ALWAYS provide fresh data regardless of WebSocket connections")
    
    # Start the periodic metrics broadcast after the event loop starts
    def start_background_tasks():
        asyncio.create_task(periodic_metrics_broadcast())
    
    # Schedule the background task to start after the loop is running
    tornado.ioloop.IOLoop.current().add_callback(start_background_tasks)
    
    try:
        tornado.ioloop.IOLoop.current().start()
    except KeyboardInterrupt:
        print("\n👋 Shutting down server...")
        tornado.ioloop.IOLoop.current().stop()

if __name__ == "__main__":
    main()