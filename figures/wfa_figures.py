"""WFA shared maths figures for Python builders (PowerPoint lessons, learning papers, worksheets).

Every picture comes from Reasoning Papers' drawing code (reasoning-papers/src), bundled into
figures/wfa-figures.js and rendered by figures/render.js. Never draw a maths figure a second way.

    from wfa_figures import figure_png, question_png, figures_png

    f = figure_png('tape', {'rows': [{'label': 'Amy', 'n': 3, 'each': '?'}]}, name='tape1', out='/tmp/figs')
    f['file'], f['widthMM'], f['heightMM']        # PNG path and true size for placing on a slide

    q = question_png('Y6_NC_16.cubes-cuboid', seed=4, out='/tmp/figs')
    q['answer']                                  # the generator's answer, for the marking page

    # python-pptx: slide.shapes.add_picture(f['file'], left, top, width=Mm(f['widthMM']))

Needs Node. PNG needs Playwright (Pro: installed globally). Without Playwright, SVG-only figures
still work with format='svg'; svg_to_png() converts them with cairosvg or rsvg-convert.
The bundle is found next to this file, or fetched from the public staff-tools repo (FIGURES_URL).
"""
import json
import os
import shutil
import subprocess
import tempfile
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
FIGURES_URL = 'https://raw.githubusercontent.com/wallscourtfarm/staff-tools/main/figures/'


def _ensure_files(folder=HERE):
    """Make sure render.js and wfa-figures.js are present (download them if this file was copied alone)."""
    for name in ('render.js', 'wfa-figures.js'):
        p = os.path.join(folder, name)
        if not os.path.exists(p):
            urllib.request.urlretrieve(FIGURES_URL + name, p)
    return os.path.join(folder, 'render.js')


def render(specs, out=None):
    """Render a list of spec dicts (see render.js). Returns one result dict per spec."""
    out = out or tempfile.mkdtemp(prefix='wfa-fig-')
    os.makedirs(out, exist_ok=True)
    renderer = _ensure_files()
    r = subprocess.run(['node', renderer, '-', '--out', out], input=json.dumps(specs),
                       capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr.strip() or r.stdout.strip())
    return [json.loads(line) for line in r.stdout.splitlines() if line.strip().startswith('{')]


def figure_png(figure, *args, name='figure', out=None, answers=False, scale=4, transparent=False):
    """One drawing-kit figure ('tape', 'shape', 'FIG.counters', ...) as a PNG."""
    return render([{'name': name, 'figure': figure, 'args': list(args), 'answers': answers,
                    'scale': scale, 'transparent': transparent}], out)[0]


def figure_svg(figure, *args, name='figure', out=None, answers=False):
    """One SVG-only figure as a standalone .svg (no browser needed)."""
    return render([{'name': name, 'figure': figure, 'args': list(args), 'answers': answers,
                    'format': 'svg'}], out)[0]


def question_png(gen_id, seed=1, name=None, out=None, answers=False, part='whole', scale=4):
    """A generated Reasoning Papers question (part='whole') or just its picture (part='figure')."""
    return render([{'name': name or gen_id.replace('.', '_') + '_' + str(seed), 'question': gen_id,
                    'seed': seed, 'answers': answers, 'part': part, 'scale': scale}], out)[0]


def figures_png(specs, out=None):
    """Many figures in one browser run (much faster than calling figure_png in a loop)."""
    return render(specs, out)


def svg_to_png(svg_path, png_path=None, scale=4):
    """Convert a standalone figure SVG to PNG without a browser."""
    png_path = png_path or svg_path[:-4] + '.png'
    try:
        import cairosvg
        cairosvg.svg2png(url=svg_path, write_to=png_path, scale=scale)
    except (ImportError, OSError):
        if not shutil.which('rsvg-convert'):
            raise RuntimeError('install cairosvg (pip install cairosvg) or rsvg-convert')
        subprocess.run(['rsvg-convert', '-z', str(scale), svg_path, '-o', png_path], check=True)
    return png_path


if __name__ == '__main__':
    import sys
    print(json.dumps(question_png(sys.argv[1] if len(sys.argv) > 1 else 'Y6_NC_16.cubes-cuboid', out='/tmp/wfa-fig-test'), indent=1))
