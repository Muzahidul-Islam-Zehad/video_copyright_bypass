import os
import subprocess
import math
import random
from processors.audio_processor import get_all_audio_filters
from processors.video_processor import get_all_video_filters
from processors.metadata_processor import get_metadata_args

def get_video_duration(input_path):
    result = subprocess.run([
        "ffprobe", "-v", "error", "-show_entries",
        "format=duration", "-of",
        "default=noprint_wrappers=1:nokey=1", input_path
    ], capture_output=True, text=True)
    try:
        return float(result.stdout.strip())
    except ValueError:
        return 10.0 # Fallback 

def process_video(input_path, output_path, methods, strengths, file_id, statuses):
    try:
        statuses[file_id].update({"status": "processing", "progress": 5})
        
        duration = get_video_duration(input_path)
        chunk_length = 10.0 # 6 chunks every 60 seconds
        num_chunks = math.ceil(duration / chunk_length)
        
        chunk_files = []
        base_dir = os.path.dirname(output_path)
        
        # Get static base filters (without dynamic speed)
        base_a = get_all_audio_filters(methods, strengths)
        base_v = get_all_video_filters(methods, strengths)
        meta_args = get_metadata_args()

        with open("ffmpeg_run.log", "w") as log:
            for i in range(num_chunks):
                # Calculate progress
                progress = 5 + int((i / num_chunks) * 80)
                statuses[file_id].update({"status": "processing", "progress": progress})
                
                start_time = i * chunk_length
                chunk_out = os.path.join(base_dir, f"{file_id}_chunk_{i}.ts")
                chunk_files.append(chunk_out)
                
                v_filters = []
                a_filters = []
                
                if base_v: v_filters.append(base_v)
                if base_a: a_filters.append(base_a)
                
                # Dynamic variable speed every chunk
                if methods.get('audio_speed'):
                    # Randomize speed factor subtly but safely within a watchable tier
                    speed_factor = random.uniform(0.96, 1.04) 
                    v_filters.append(f"setpts={1/speed_factor:.5f}*PTS")
                    a_filters.append(f"atempo={speed_factor:.5f}")
                    
                v_chain = ",".join(v_filters) if v_filters else None
                a_chain = ",".join(a_filters) if a_filters else None
                
                cmd = [
                    "ffmpeg", "-y", "-ss", str(start_time), "-t", str(chunk_length),
                    "-i", input_path
                ]
                
                if v_chain: cmd.extend(["-vf", v_chain])
                if a_chain: cmd.extend(["-af", a_chain])
                    
                # Use .ts format for highly robust concatenation + constant framerate
                cmd.extend([
                    "-c:v", "libx264", "-preset", "fast", "-crf", "23",
                    "-c:a", "aac", "-b:a", "192k",
                    "-r", "30", # Force 30fps to avoid mismatched framerate sync drops
                    "-video_track_timescale", "90000",
                    chunk_out
                ])
                
                subprocess.run(cmd, check=True, stdout=log, stderr=subprocess.STDOUT)

        # Concatenate 
        statuses[file_id].update({"status": "processing", "progress": 90})
        concat_list = os.path.join(base_dir, f"{file_id}_concat.txt")
        
        with open(concat_list, "w") as f:
            for cf in chunk_files:
                f.write(f"file '{os.path.basename(cf)}'\n")
                
        concat_cmd = [
            "ffmpeg", "-y", "-f", "concat", "-safe", "0",
            "-i", concat_list
        ]
        concat_cmd.extend(meta_args)
        concat_cmd.extend([
            "-c", "copy",
            output_path
        ])
        
        with open("ffmpeg_run.log", "a") as log:
            subprocess.run(concat_cmd, check=True, stdout=log, stderr=subprocess.STDOUT)
        
        # Cleanup temp chunks
        for cf in chunk_files:
            if os.path.exists(cf): os.remove(cf)
        if os.path.exists(concat_list): os.remove(concat_list)
        
        statuses[file_id].update({"status": "complete", "progress": 100})
    except Exception as e:
        statuses[file_id].update({"status": "error", "message": f"FFmpeg Error: {str(e)}"})
