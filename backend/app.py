from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import uuid
import threading
import logging
from process import process_video

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = os.path.join('backend', 'temp')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# In-memory database
statuses = {}

# Simple test route
@app.route('/')
def hello():
    return "API running"

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'video' not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files['video']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    filename = secure_filename(file.filename)
    file_id = str(uuid.uuid4())
    ext = os.path.splitext(filename)[1]
    saved_path = os.path.join(UPLOAD_FOLDER, f"{file_id}_original{ext}")
    
    file.save(saved_path)
    
    # Store mapping 
    statuses[file_id] = {
        "status": "uploaded",
        "original_name": filename,
        "input_path": saved_path,
        "output_path": os.path.join(UPLOAD_FOLDER, f"{file_id}_edited.mp4")
    }
    
    return jsonify({"file_id": file_id})

@app.route('/process', methods=['POST'])
def process():
    data = request.json
    file_id = data.get('file_id')
    methods = data.get('methods', {})
    strengths = data.get('strengths', {})
    
    if file_id not in statuses:
        return jsonify({"error": "Invalid file ID"}), 404
        
    info = statuses[file_id]
    
    threading.Thread(
        target=process_video, 
        args=(info['input_path'], info['output_path'], methods, strengths, file_id, statuses)
    ).start()
    
    return jsonify({"message": "Processing started", "file_id": file_id})

@app.route('/status/<file_id>', methods=['GET'])
def status(file_id):
    if file_id not in statuses:
        return jsonify({"error": "Not found"}), 404
        
    return jsonify(statuses[file_id])

@app.route('/download/<file_id>', methods=['GET'])
def download(file_id):
    if file_id not in statuses:
        return jsonify({"error": "Not found"}), 404
        
    info = statuses[file_id]
    if info['status'] != 'complete':
        return jsonify({"error": "Not complete"}), 400
        
    output_path = info.get('output_path') or os.path.join(UPLOAD_FOLDER, f"{file_id}_edited.mp4")
    original_name = info.get('original_name', 'video.mp4')
        
    return send_file(
        output_path,
        as_attachment=True,
        download_name=f"edited_{original_name}"
    )

if __name__ == '__main__':
    app.run(debug=True, port=5000)
