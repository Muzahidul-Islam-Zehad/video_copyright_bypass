def get_grain_filter(strength):
    # Ultra-subtle, invisible grain to change hashing but leave visual intact
    level = 1 if strength == 'low' else 2 if strength == 'medium' else 3
    return f"noise=alls={level}:allf=t+u"

def get_color_filter(strength):
    bright_adj = 0.05 if strength == 'low' else 0.10 if strength == 'medium' else 0.15
    cont_adj = 1.05 if strength == 'low' else 1.10 if strength == 'medium' else 1.20
    sat_adj = 1.10 if strength == 'low' else 1.20 if strength == 'medium' else 1.30
    return f"eq=brightness={bright_adj}:contrast={cont_adj}:saturation={sat_adj}"

def get_crop_filter(strength):
    crop_px = 6 if strength == 'low' else 12 if strength == 'medium' else 24
    return f"crop=iw-{crop_px*2}:ih-{crop_px*2}:{crop_px}:{crop_px},scale=iw:ih"

def get_all_video_filters(methods, strengths_dict):
    filters = []
    if methods.get('video_grain'):
        filters.append(get_grain_filter(strengths_dict.get('video_grain', 'low')))
    if methods.get('video_color'):
        filters.append(get_color_filter(strengths_dict.get('video_color', 'low')))
    if methods.get('video_crop'):
        filters.append(get_crop_filter(strengths_dict.get('video_crop', 'low')))
    
    # Note: speed is now processed dynamically per-chunk in process.py!
        
    return ','.join(filters) if filters else None
