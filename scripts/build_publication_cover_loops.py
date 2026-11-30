#!/usr/bin/env python3
"""Bake the supplied cover and both fades into infinitely looping GIFs."""
import argparse
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPECS = [
    ('gamescaling', 'files/previews/gamescaling-grid-3x3.mp4', 720, 456),
    ('gamer', 'images/previews/gamer-diversity.gif', 480, 270),
]


def build(ffmpeg, name, source_path, width, height):
    source = ROOT / source_path
    cover = ROOT / f'images/previews/{name}-cover.png'
    output = ROOT / f'images/previews/{name}-cover-loop.gif'
    probe = subprocess.run([ffmpeg, '-hide_banner', '-i', str(source)], capture_output=True, text=True)
    hours, minutes, seconds = re.search(r'Duration: (\d+):(\d+):([\d.]+)', probe.stderr).groups()
    duration = int(hours) * 3600 + int(minutes) * 60 + float(seconds)
    # Freeze only outside the original clip so neither fade trims its content.
    normalize = (f'fps=10,scale={width}:{height}:force_original_aspect_ratio=decrease:flags=lanczos,'
                 f'pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=white,'
                 'setsar=1,settb=AVTB,format=yuv444p,setpts=PTS-STARTPTS')
    graph = (
        f'[0:v]{normalize}[cover];'
        f'[1:v]{normalize},tpad=start_mode=clone:start_duration=0.6:stop_mode=clone:stop_duration=0.6[clip];'
        f'[2:v]{normalize}[end];'
        '[cover][clip]xfade=transition=fade:duration=0.6:offset=2[intro];'
        f'[intro][end]xfade=transition=fade:duration=0.6:offset={duration + 2.6:.2f},'
        'format=rgb24,split[colors][frames];'
        '[colors]palettegen=stats_mode=full:reserve_transparent=0[palette];'
        '[frames][palette]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle[out]'
    )
    args = [ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-filter_complex_threads', '2',
            '-loop', '1', '-framerate', '10', '-t', '2.6', '-i', str(cover)]
    if source.suffix == '.gif':
        args += ['-ignore_loop', '1']
    args += ['-i', str(source), '-loop', '1', '-framerate', '10', '-t', '0.7', '-i', str(cover),
             '-filter_complex', graph, '-map', '[out]', '-an', '-loop', '0', '-final_delay', '10', str(output)]
    subprocess.run(args, check=True)
    print(f'{output.name}: {duration + 3.3:.1f}s, {output.stat().st_size / 1024**2:.2f} MiB', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--ffmpeg', default='ffmpeg')
    args = parser.parse_args()
    for spec in SPECS:
        build(args.ffmpeg, *spec)
