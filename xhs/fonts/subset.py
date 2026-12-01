"""
Subset the bundled mini-tool fonts: ASCII, the 1550 most frequent Han characters
(by jieba's dictionary) and every Han character in the poster source.
Run: uv run --with fonttools --with brotli --with jieba xhs/fonts/subset.py
Put the full fonts in xhs/fonts/sources/ first (file names below).
"""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import jieba
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).parent
sources = root / 'sources'  # full fonts, not committed; see the OFL files for where to get them
output = root
font_files = (
    ('zhimangxing', 'zhimangxing.ttf', 'WordArt Zhi Mang Xing'),
    ('mashanzheng', 'mashanzheng.ttf', 'WordArt Ma Shan Zheng'),
    ('maokenround', 'maokenround.ttf', 'WordArt Maoken Round'),
    ('notoserifblack', 'sourcehanheavy.otf', 'WordArt Serif Black'),
)

counts = Counter()
dictionary = Path(jieba.__file__).with_name('dict.txt')
for line in dictionary.read_text().splitlines():
    word, frequency, *_ = line.split()
    for character in word:
        if '\u4e00' <= character <= '\u9fff':
            counts[character] += int(frequency)

characters = set(chr(n) for n in range(32, 127))
characters.update(character for character, _ in counts.most_common(1550))
source_html = (root.parent.parent / 'src' / 'index.js').read_text()
characters.update(c for c in source_html if '\u3000' <= c <= '\u9fff')
characters.update('小红书艺术字生成器春夏秋冬生日快乐上班辛苦了周末见开张大吉设计快乐萌娘百科龍鳳靈學會設計臺灣繁體齉')
chars = ''.join(sorted(characters))
ofl = (sources / 'sourcehanheavy.OFL.txt').read_text().strip()

def prepare(item):
    output_name, filename, family = item
    font = TTFont(sources / filename)
    copyright_notice = font['name'].getDebugName(0)
    if output_name in {'maokenround', 'notoserifblack'}:
        (output / (output_name + '.OFL.txt')).write_text(copyright_notice + '\n\n' + ofl + '\n')

    options = subset.Options()
    options.name_IDs = ['*']
    options.name_legacy = True
    options.hinting = False
    worker = subset.Subsetter(options=options)
    worker.populate(text=chars)
    worker.subset(font)

    # Use unique names for the redistributed subsets and preserve license and copyrights.
    postscript_name = family.replace(' ', '') + '-Regular'
    naming = {1: family, 2: 'Regular', 3: postscript_name, 4: family, 6: postscript_name,
              16: family, 17: 'Regular', 21: family, 22: 'Regular'}
    for entry in font['name'].names:
        if entry.nameID in naming:
            entry.string = naming[entry.nameID]
    if 'CFF ' in font:
        cff = font['CFF '].cff
        cff.fontNames = [postscript_name]
        cff[0].FamilyName = family
        cff[0].FullName = family
    font.flavor = 'woff2'
    file = output / (output_name + '.woff2')
    font.save(file)
    cmap = font.getBestCmap()
    print(f'{family}: {sum(0x4e00 <= code <= 0x9fff for code in cmap)} Han glyphs, {file.stat().st_size} bytes')

with ThreadPoolExecutor() as pool:
    list(pool.map(prepare, font_files))
