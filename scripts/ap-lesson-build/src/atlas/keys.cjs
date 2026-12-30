// Short reading keys aligned to each of the three narrated panels.
module.exports=Object.fromEntries(`
2.2 6 mm² per mm³|3 mm² per mm³|Microvilli add area
2.3 Polar head, nonpolar tails|Tails face inward|Proteins span the core
2.4 Diffusion through lipids|Oxygen faces Na⁺|Pore lines the pathway
2.5 Passive ion flow|ATP powers the pump|Net one charge out
2.6 Binding site exposed|Site closed to both sides|Cargo released inside
2.7 Hypotonic outside|Hypertonic outside|Contractile vacuole
2.8 A gradient supplies energy|Membrane pinches off|Vesicle fuses
2.9 ATP drives H⁺ transport|High H⁺, low pH|Hydrolysis of cargo
2.10 One cell inside another|Two membranes|Circular DNA
3.1 Substrate fits pocket|Lower activation energy|Enzyme can bind again
3.2 Shape supports binding|Weak interactions break|Active site occupied
3.4 Light excites electrons|H⁺ flows through synthase|CO₂ enters in the stroma
3.5 In the cytosol|CO₂ and NADH form|H⁺ flow drives ATP synthesis
4.1 Neighboring cells touch|Short diffusion distance|Signal travels in blood
4.2 Ligand binds receptor|Signal crosses membrane|Cell activity changes
4.3 Relay protein activated|One activates many|Phosphate transfer
4.4 Blood glucose rises|Beta cells signal|Glucose falls toward normal
4.5 Sister chromatids form|Paired sisters line up|Sisters move apart
4.6 Check the kinetochore|Anaphase held back|Unequal chromosome counts
5.1 Maternal and paternal|Homologs separate|Sisters separate
5.2 One chromatid per homolog|Matching DNA regions|New allele combinations
5.3 Each contributes P or p|1 PP : 2 Pp : 1 pp|Complete dominance
5.4 Intermediate phenotype|One allele per gamete|Both products visible
5.5 Same starting genotype|More light available|Different environment
6.1 Sugar, phosphate, base|A pairs with T in DNA|Paired stem, unpaired loop
6.2 Strands separate|Synthesis runs 5′ to 3′|Ligase joins fragments
6.4 AUG sets the frame|GCU codes for alanine|Release factor binds
6.5 Repressor blocks access|Repressor changes shape|RNA polymerase proceeds
6.6 Shared DNA sequence|Neural genes active|Insulin gene active
6.7 Same amino acid|Different amino acid|Downstream triplets shift
6.8 DNA starts in wells|Short fragments go farther|Same height, similar size
7.1 Different beak sizes|Food changes survival|Allele frequencies shift
7.2 One extreme favored|Middle favored|Both extremes favored
7.3 Traits already vary|Leaf size matters|Bud size matters
7.4 Initial gene pool|Population bottleneck|Alleles enter or leave
7.5 Two copies per diploid|Multiply probabilities|pq + qp = 2pq
7.6 Same basic bone order|Swimming|Flight
7.7 No nuclear envelope|DNA inside nucleus|Shared ancestry
7.8 Compare camouflage|Visibility changes|Inherited traits spread
7.9 Follow both branches|Find their shared node|Same branching order
7.10 Gene flow reduced|Differences accumulate|Can they interbreed?
7.11 Variation before stress|Selection pressure|Survivors reproduce
7.12 Small organic molecules|Potential catalysis|Boundary retains contents
8.1 Light detected at tip|Shaded side elongates|Shoot bends toward light
8.2 Chemical energy stored|Some energy transferred|Less available energy
8.3 Births and immigration|Deaths and emigration|Growth scales with size
8.4 Resources abundant|Competition increases|Net growth near zero
8.5 Predator limits prey|Fewer competitors|More species can persist
8.6 Similar proportions|Lower evenness|Compare richness too
8.7 Nutrient input rises|More organic matter|Decomposers consume O₂
`.trim().split('\n').map(s=>[s.split(' ')[0],s.slice(s.indexOf(' ')+1).split('|')]));
