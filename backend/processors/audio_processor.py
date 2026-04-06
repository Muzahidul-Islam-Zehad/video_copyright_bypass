def get_pitch_filter(strength):
    factor = 1.02 if strength == 'low' else 1.04 if strength == 'medium' else 1.06
    return f"asetrate=44100*{factor},atempo=1/{factor}"

def get_noise_filter(strength):
    # Heavy parametric EQ + subtle compression to scramble fingerprint without ruining speech
    level = 2 if strength == 'low' else 4 if strength == 'medium' else 8
    return f"treble=g={level},bass=g=-{level},acompressor=ratio=2:makeup={level/2}"

def get_all_audio_filters(methods, strengths_dict):
    filters = []
    if methods.get('audio_pitch'):
        filters.append(get_pitch_filter(strengths_dict.get('audio_pitch', 'low')))
    if methods.get('audio_noise'):
        filters.append(get_noise_filter(strengths_dict.get('audio_noise', 'low')))
    # Note: audio_speed is now processed dynamically per-chunk in process.py!
    return ','.join(filters) if filters else None
