const { text, label, arrow, rect, ellipse, path } = require('../helpers.cjs');

// A row of bases, spaced out and centred on x.
const seq = (x, y, s, o = {}) => label(x, y, s.split('').join(' '), { size: 34, anchor: 'middle', ...o });
// A box on an RNA strand, left edge x, width w, top y.
const box = (x, w, y, color) => rect(x, y, w, 50, { color, fill: color, r: 4 });

module.exports = {
  slug: '6-3-transcription-and-rna-processing',
  unit: 6,
  topic: '6.3',
  title: 'Transcription and RNA processing',
  objectives: [
    { code: 'IST-1.N', statement: 'Describe the mechanisms by which genetic information flows from DNA to RNA to protein.' },
  ],
  beats: [
    {
      id: 'hook', kind: 'teach', role: 'hook', title: 'A recipe that never leaves the library',
      say: `[[nuc:12]][[dna:12]]In your cells, DNA stays inside the nucleus, like a reference book that never leaves the library.
        [[out:14]][[outl:14]]But proteins are built outside the nucleus, by ribosomes in the cytoplasm.
        [[rib:12]][[ribl:12]]So the cell makes a working copy of just one gene at a time, and sends the copy out.
        [[q:16]]That copy is messenger RNA. This lesson is about how it is made, and how it is edited before it leaves.`,
      draw: {
        nuc: ellipse(380, 240, 200, 150, { color: 'blue', fill: 'blue' }),
        dna: label(380, 222, 'DNA stays here', { color: 'blue', size: 26, anchor: 'middle' }),
        out: arrow(590, 240, 760, 240, { color: 'amber' }),
        outl: label(675, 185, 'mRNA copy', { color: 'amber', size: 24, anchor: 'middle' }),
        rib: ellipse(850, 240, 70, 50, { color: 'green', fill: 'green' }),
        ribl: label(850, 310, 'ribosome', { color: 'green', size: 24, anchor: 'middle' }),
        q: text(600, 440, 'How is the copy made, and how is it edited?', { anchor: 'middle', color: 'muted', w: 900 }),
      },
    },
    {
      id: 'central-dogma', kind: 'teach', role: 'idea', title: 'DNA to RNA to protein',
      say: `[[d:10]]Genetic information flows in one main direction. It starts in DNA.
        [[t1:12]][[t1l:12]][[r:12]]Transcription copies a gene's DNA sequence into RNA.
        [[t2:12]][[t2l:12]][[p:12]]Translation then reads the RNA to build a protein, a chain of amino acids.
        [[note:16]]Today is the first step, transcription, plus the editing that happens to the RNA in eukaryotes.`,
      draw: {
        d: label(200, 180, 'DNA', { size: 44, color: 'blue', anchor: 'middle' }),
        t1: arrow(270, 210, 500, 210, { color: 'amber' }),
        t1l: label(385, 140, 'transcription', { color: 'amber', size: 24, anchor: 'middle' }),
        r: label(600, 180, 'RNA', { size: 44, color: 'amber', anchor: 'middle' }),
        t2: arrow(700, 210, 930, 210, { color: 'green' }),
        t2l: label(815, 140, 'translation', { color: 'green', size: 24, anchor: 'middle' }),
        p: label(1030, 180, 'protein', { size: 44, color: 'green', anchor: 'middle' }),
        note: text(600, 320, 'Today: transcription, and RNA processing in eukaryotes', { anchor: 'middle', color: 'muted', w: 1000 }),
      },
    },
    {
      id: 'polymerase', kind: 'teach', role: 'idea', title: 'RNA polymerase reads the template', dx: -63,
      say: `[[cod:14]][[codl:14]]A gene has two DNA strands. The top one here is the coding strand.
        [[tem:14]][[teml:14]]The bottom one is the template strand, and it is the one that gets read.
        [[pol:16]][[poll:16]]RNA polymerase moves along the template strand from its three prime end to its five prime end.
        [[rna:18]][[rnal:18]]It builds the RNA in the opposite direction, five prime to three prime, pairing each new base with the template.
        [[pair:18]]The pairing rules are the same as in DNA, except that RNA uses uracil in place of thymine. So A on the template gives U in the RNA.
        [[same:16]]Notice that the RNA matches the coding strand, with U wherever the coding strand has T.`,
      draw: {
        cod: seq(600, 80, 'ATGCCT', { color: 'blue' }),
        codl: label(600, 30, 'coding strand   5′ → 3′', { color: 'muted', size: 22, anchor: 'middle' }),
        tem: seq(600, 160, 'TACGGA', { color: 'teal' }),
        teml: label(600, 215, 'template strand   3′ → 5′ (read)', { color: 'muted', size: 22, anchor: 'middle' }),
        pol: ellipse(960, 175, 80, 50, { color: 'pink', fill: 'pink' }),
        poll: label(960, 240, 'RNA polymerase', { color: 'pink', size: 22, anchor: 'middle' }),
        rna: seq(600, 290, 'AUGCCU', { color: 'amber' }),
        rnal: label(600, 345, 'mRNA   built 5′ → 3′', { color: 'muted', size: 22, anchor: 'middle' }),
        pair: text(600, 420, 'Pairing: A-U, T-A, G-C, C-G (uracil replaces thymine)', { anchor: 'middle', size: 26, w: 1000 }),
        same: label(600, 500, 'mRNA = coding strand, with U for T', { color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'check-template', kind: 'check', role: 'idea', title: 'Transcribe it',
      say: `[[c:18]]A template strand reads three prime, T A C G G A, five prime. What mRNA is transcribed from it?`,
      draw: { c: label(600, 60, 'Template: 3′ T A C G G A 5′.  mRNA?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: '5′ AUGCCU 3′' },
          { text: '5′ ATGCCT 3′', misconception: 'RNA uses uracil, not thymine. Wherever the template has A, the mRNA gets U.' },
          { text: '3′ AUGCCU 5′', misconception: 'The bases are right, but the ends are flipped. The mRNA is antiparallel to the template, so the end that pairs with the template’s 3′ end is the mRNA’s 5′ end.' },
          { text: '5′ UACGGA 3′', misconception: 'That copies the template with T swapped for U. The mRNA is complementary to the template: T pairs with A, A with U, C with G, G with C.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[r1:14]]Pair each base: T gives A, A gives U, C gives G, and G gives C.
          [[r2:14]]The mRNA runs antiparallel to the template, so it reads five prime, A U G C C U, three prime.`,
        draw: {
          r1: label(600, 40, 'T→A   A→U   C→G   G→C', { color: 'muted', anchor: 'middle' }),
          r2: label(600, 110, '5′  A U G C C U  3′', { size: 34, color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'example-coding', kind: 'teach', role: 'example', title: 'Worked example: from the coding strand',
      say: `[[e0:16]]Sometimes you are given the coding strand instead. Say it reads five prime, A T G G C A T T C, three prime.
        [[e1:18]]The template is its complement, running the other way: three prime, T A C C G T A A G, five prime.
        [[e2:20]]Transcribe the template, and you get five prime, A U G G C A U U C, three prime.
        [[e3:16]]That is the coding strand again, with every T turned into U. That shortcut always works.`,
      draw: {
        e0: label(600, 40, 'coding:   5′  A T G G C A T T C  3′', { size: 32, color: 'blue', anchor: 'middle' }),
        e1: label(600, 120, 'template:   3′  T A C C G T A A G  5′', { size: 32, color: 'teal', anchor: 'middle' }),
        e2: label(600, 200, 'mRNA:   5′  A U G G C A U U C  3′', { size: 32, color: 'amber', anchor: 'middle' }),
        e3: label(600, 300, 'Shortcut: mRNA = coding strand with T → U', { color: 'green', anchor: 'middle' }),
      },
    },
    {
      id: 'stages', kind: 'teach', role: 'idea', title: 'Starting and stopping', dx: 130,
      say: `[[s0:16]]Transcription starts at a promoter, a DNA sequence just before the gene where RNA polymerase binds.
        [[s1:16]]In eukaryotes, proteins called transcription factors help the polymerase bind there.
        [[s2:16]]The polymerase then unwinds the DNA and adds RNA nucleotides one at a time. That is elongation.
        [[s3:14]]At the end of the gene, the polymerase lets go and the RNA is released. That is termination.`,
      draw: {
        s0: text(80, 60, 'Initiation: RNA polymerase binds the promoter', { color: 'blue', weight: 700, size: 30 }),
        s1: label(100, 140, 'eukaryotes: helped by transcription factors', { color: 'muted' }),
        s2: text(80, 230, 'Elongation: unwind, add nucleotides 5′ → 3′', { color: 'amber', weight: 700, size: 30 }),
        s3: text(80, 330, 'Termination: polymerase releases the RNA', { color: 'green', weight: 700, size: 30 }),
      },
    },
    {
      id: 'processing', kind: 'teach', role: 'idea', title: 'Editing the RNA',
      say: `[[prel:12]][[x1:12]][[x1l:12]][[i1:12]][[i1l:12]][[x2:12]][[x2l:12]][[i2:12]][[i2l:12]][[x3:12]][[x3l:12]]In eukaryotes, the first RNA made is pre-mRNA, and it is edited before it leaves the nucleus.
        [[cap:14]][[capl:14]]A modified guanine nucleotide, the five prime cap, is added to the front.
        [[tail:14]][[taill:14]]A long run of adenines, the poly A tail, is added to the back.
        [[prot:16]]Both protect the mRNA from being broken down, and help it leave the nucleus and attach to a ribosome.
        [[matl:22]][[cap2:22]][[m1:22]][[m1l:22]][[m2:22]][[m2l:22]][[m3:22]][[m3l:22]][[tail2:22]]Then splicing cuts out the introns, the stretches that do not code, and joins the exons together. The result is mature mRNA.`,
      draw: {
        prel: label(600, 50, 'pre-mRNA', { color: 'muted', size: 26, anchor: 'middle' }),
        x1: box(220, 140, 120, 'blue'), x1l: label(290, 132, 'exon 1', { color: 'blue', size: 22, anchor: 'middle' }),
        i1: box(360, 120, 120, 'muted'), i1l: label(420, 132, 'intron', { color: 'muted', size: 22, anchor: 'middle' }),
        x2: box(500, 140, 120, 'blue'), x2l: label(570, 132, 'exon 2', { color: 'blue', size: 22, anchor: 'middle' }),
        i2: box(660, 120, 120, 'muted'), i2l: label(720, 132, 'intron', { color: 'muted', size: 22, anchor: 'middle' }),
        x3: box(800, 140, 120, 'blue'), x3l: label(870, 132, 'exon 3', { color: 'blue', size: 22, anchor: 'middle' }),
        cap: ellipse(185, 145, 20, 20, { color: 'amber', fill: 'amber' }),
        capl: label(185, 190, '5′ cap', { color: 'amber', size: 22, anchor: 'middle' }),
        tail: path('M960 145 Q975 130 990 145 T1020 145 T1050 145', { color: 'amber', width: 4 }),
        taill: label(1005, 190, 'poly-A tail', { color: 'amber', size: 22, anchor: 'middle' }),
        prot: label(600, 240, 'cap and tail: protection, export, ribosome binding', { color: 'amber', size: 24, anchor: 'middle' }),
        matl: label(600, 320, 'mature mRNA: introns removed, exons joined', { color: 'green', size: 26, anchor: 'middle' }),
        cap2: ellipse(355, 405, 20, 20, { color: 'amber', fill: 'amber' }),
        m1: box(390, 140, 380, 'blue'), m1l: label(460, 392, 'exon 1', { color: 'blue', size: 22, anchor: 'middle' }),
        m2: box(530, 140, 380, 'blue'), m2l: label(600, 392, 'exon 2', { color: 'blue', size: 22, anchor: 'middle' }),
        m3: box(670, 140, 380, 'blue'), m3l: label(740, 392, 'exon 3', { color: 'blue', size: 22, anchor: 'middle' }),
        tail2: path('M830 405 Q845 390 860 405 T890 405 T920 405', { color: 'amber', width: 4 }),
      },
    },
    {
      id: 'alt-splicing', kind: 'teach', role: 'example', title: 'Example: one gene, more than one protein',
      say: `[[pl:12]][[pa:12]][[pb:12]][[pc:12]][[pd:12]]Here is a pre-mRNA with four exons. The cell does not always keep all of them.
        [[a1:16]][[a2:16]][[a3:16]][[al:16]]In one cell type, splicing keeps exons one, two and four.
        [[b1:16]][[b2:16]][[b3:16]][[bl:16]]In another, it keeps exons one, three and four.
        [[res:20]]The two mature mRNAs code for two different proteins, from the same gene. This is alternative splicing, and it is why humans make far more proteins than they have genes.`,
      draw: {
        pl: label(600, 30, 'pre-mRNA: exons 1 to 4, introns between', { color: 'muted', size: 24, anchor: 'middle' }),
        pa: box(250, 140, 80, 'blue'), pb: box(430, 140, 80, 'teal'), pc: box(610, 140, 80, 'pink'), pd: box(790, 140, 80, 'green'),
        a1: box(320, 120, 230, 'blue'), a2: box(440, 120, 230, 'teal'), a3: box(560, 120, 230, 'green'),
        al: label(800, 242, 'mRNA A: 1, 2, 4', { size: 24, anchor: 'middle' }),
        b1: box(320, 120, 330, 'blue'), b2: box(440, 120, 330, 'pink'), b3: box(560, 120, 330, 'green'),
        bl: label(800, 342, 'mRNA B: 1, 3, 4', { size: 24, anchor: 'middle' }),
        res: text(600, 430, 'Same gene, two mature mRNAs, two different proteins', { anchor: 'middle', color: 'amber', weight: 700, w: 1000 }),
      },
    },
    {
      id: 'mistake', kind: 'teach', role: 'mistake', title: 'Common mistake: what gets cut, and what gets read', dx: 150,
      say: `[[m0:16]]A common mistake is to say that introns are cut out of the DNA. They are not.
        [[m1:16]]Splicing edits the pre-mRNA. The gene in the DNA keeps all its introns, and can be transcribed again.
        [[m2:16]]A second mistake is to say that RNA polymerase reads the coding strand. It reads the template strand.
        [[m3:14]]The coding strand only gets its name because the mRNA ends up matching it.`,
      draw: {
        m0: text(80, 60, 'Mistake: "introns are cut out of the DNA"', { color: 'red', weight: 700, size: 34 }),
        m1: text(100, 160, 'Splicing edits the pre-mRNA. The DNA keeps its introns.', { size: 28, color: 'green', w: 820 }),
        m2: text(100, 270, 'RNA polymerase reads the template strand, not the coding strand', { size: 28, color: 'blue', w: 820 }),
        m3: label(100, 380, 'The mRNA matches the coding strand (T → U)', { color: 'amber' }),
      },
    },
    {
      id: 'check-explain', kind: 'check', role: 'idea', title: 'One gene, many proteins',
      say: `[[w:16]]Explain how a single eukaryotic gene can code for more than one protein.`,
      draw: { w: label(600, 50, 'How can one gene code for more than one protein?', { size: 32, anchor: 'middle' }) },
      answer: {
        mode: 'open',
        via: 'text',
        expected: 'The gene is transcribed into pre-mRNA, which is spliced: introns are removed and exons are joined. Through alternative splicing, different combinations of exons can be kept in the mature mRNA, so the same gene gives different mature mRNAs, which are translated into different proteins (different amino acid sequences).',
        criteria: [
          'Describes splicing of pre-mRNA: introns removed and exons joined',
          'States that different combinations of exons can be kept (alternative splicing)',
          'Connects different mature mRNAs to different proteins or amino acid sequences',
        ],
      },
      reveal: {
        say: `[[v1:12]]Pre-mRNA is spliced: introns out, exons joined.
          [[v2:14]]Alternative splicing keeps different combinations of exons in different cells.
          [[v3:12]]Different mature mRNAs are translated into different proteins.`,
        draw: {
          v1: label(600, 40, 'Splicing: introns out, exons joined', { color: 'blue', anchor: 'middle' }),
          v2: label(600, 110, 'Alternative splicing: different exon combinations', { color: 'amber', anchor: 'middle' }),
          v3: label(600, 180, 'Different mRNAs → different proteins', { color: 'green', anchor: 'middle' }),
        },
      },
    },
    {
      id: 'exam-tip', kind: 'teach', role: 'exam-tip', title: 'AP exam tip', dx: 150,
      say: `[[x0:14]]Sequence questions are easy points that are easy to lose. Always label the five prime and three prime ends.
        [[x1:16]]The mRNA is complementary and antiparallel to the template, and identical to the coding strand, with U for T.
        [[x2:18]]And check which strand you were given. Many wrong answers come from transcribing the coding strand as if it were the template.`,
      draw: {
        x0: text(80, 60, 'AP exam: label 5′ and 3′ every time', { color: 'amber', weight: 700, size: 34 }),
        x1: text(100, 160, 'mRNA: complementary and antiparallel to the template, same as coding (U for T)', { size: 28, w: 820 }),
        x2: label(100, 290, 'Check which strand you were given', { color: 'red' }),
      },
    },
    {
      id: 'check-cap', kind: 'check', role: 'idea', title: 'Cap and tail',
      say: `[[k:16]]What is the main role of the five prime cap and the poly A tail on a eukaryotic mRNA?`,
      draw: { k: label(600, 60, 'What do the 5′ cap and poly-A tail do?', { size: 34, anchor: 'middle' }) },
      answer: {
        mode: 'choice',
        options: [
          { text: 'They protect the mRNA from breakdown and help it leave the nucleus and bind a ribosome' },
          { text: 'They cut the introns out of the pre-mRNA', misconception: 'Introns are removed by splicing, done by the spliceosome. The cap and tail are added to the ends.' },
          { text: 'They code for the first and last amino acids of the protein', misconception: 'The cap and tail are not translated into amino acids. They are added after transcription for protection and export.' },
          { text: 'They show RNA polymerase where to start transcribing', misconception: 'The start site is marked by the promoter in the DNA. The cap and tail are added to the RNA afterwards.' },
        ],
        answerIndex: 0,
      },
      reveal: {
        say: `[[t1:30]]The cap and tail guard the ends of the mRNA from enzymes that would break it down, and help it get out of the nucleus and onto a ribosome.`,
        draw: { t1: label(600, 40, 'Cap and tail: protection, export, ribosome binding', { color: 'green', anchor: 'middle' }) },
      },
    },
    {
      id: 'recap', kind: 'teach', role: 'recap', title: 'Recap', dx: 183,
      say: `[[s1:14]]Information flows from DNA to RNA to protein. Transcription is the first step.
        [[s2:18]]RNA polymerase reads the template strand three prime to five prime, and builds mRNA five prime to three prime, with U in place of T.
        [[s3:16]]In eukaryotes, pre-mRNA gets a five prime cap and a poly A tail, and its introns are spliced out.
        [[s4:12]]Alternative splicing lets one gene make several proteins.`,
      draw: {
        s1: text(80, 60, 'DNA → RNA → protein', { size: 32, color: 'blue', weight: 700 }),
        s2: text(80, 150, 'Template read 3′ → 5′, mRNA built 5′ → 3′, U for T', { size: 28, w: 900 }),
        s3: text(80, 250, 'Pre-mRNA: 5′ cap, poly-A tail, introns spliced out', { size: 28, color: 'amber', weight: 700, w: 900 }),
        s4: text(80, 350, 'Alternative splicing: one gene, several proteins', { size: 28, color: 'green' }),
      },
    },
  ],
};
