from flask import Flask, render_template, request, jsonify
from datetime import datetime
import json
import os

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Storage directory
BOARDS_DIR = 'boards'
if not os.path.exists(BOARDS_DIR):
    os.makedirs(BOARDS_DIR)


@app.route('/')
def index():
    """Landing page"""
    return render_template('landing.html')


@app.route('/templates')
def templates():
    """Templates page"""
    return render_template('templates.html')


@app.route('/editor')
def editor():
    """Editor page"""
    return render_template('editor.html')


@app.route('/gallery')
def gallery():
    """Gallery page - view saved boards"""
    return render_template('gallery.html')


@app.route('/settings')
def settings():
    """Settings page"""
    return render_template('settings.html')


@app.route('/api/boards', methods=['GET'])
def get_boards():
    """Get all saved boards"""
    try:
        boards = []
        if os.path.exists(BOARDS_DIR):
            for filename in os.listdir(BOARDS_DIR):
                if filename.endswith('.json'):
                    filepath = os.path.join(BOARDS_DIR, filename)
                    with open(filepath, 'r', encoding='utf-8') as f:
                        board = json.load(f)
                        boards.append(board)
        return jsonify(boards), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/boards/<board_id>', methods=['GET'])
def get_board(board_id):
    """Get specific board"""
    try:
        filepath = os.path.join(BOARDS_DIR, f'{board_id}.json')
        if os.path.exists(filepath):
            with open(filepath, 'r', encoding='utf-8') as f:
                board = json.load(f)
            return jsonify(board), 200
        return jsonify({'error': 'Board not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/boards', methods=['POST'])
def save_board():
    """Save a new board or update existing"""
    try:
        data = request.get_json()
        
        if not data or 'items' not in data:
            return jsonify({'error': 'Invalid board data'}), 400
        
        # Generate or use provided ID
        board_id = data.get('id') or datetime.now().strftime('%Y%m%d_%H%M%S_%f')
        data['id'] = board_id
        data['timestamp'] = datetime.now().isoformat()
        
        # Save board
        filepath = os.path.join(BOARDS_DIR, f'{board_id}.json')
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        
        return jsonify({'id': board_id, 'message': 'Board saved successfully'}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/boards/<board_id>', methods=['DELETE'])
def delete_board(board_id):
    """Delete a board"""
    try:
        filepath = os.path.join(BOARDS_DIR, f'{board_id}.json')
        if os.path.exists(filepath):
            os.remove(filepath)
            return jsonify({'message': 'Board deleted'}), 200
        return jsonify({'error': 'Board not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/recent', methods=['GET'])
def get_recent_boards():
    """Get recent boards"""
    try:
        boards = []
        if os.path.exists(BOARDS_DIR):
            files = [(f, os.path.getmtime(os.path.join(BOARDS_DIR, f))) 
                    for f in os.listdir(BOARDS_DIR) if f.endswith('.json')]
            files.sort(key=lambda x: x[1], reverse=True)
            
            for filename, _ in files[:10]:  # Last 10 boards
                filepath = os.path.join(BOARDS_DIR, filename)
                with open(filepath, 'r', encoding='utf-8') as f:
                    board = json.load(f)
                    boards.append(board)
        return jsonify(boards), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)
