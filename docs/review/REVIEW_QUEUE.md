# Scientific review queue

Claims that need a check against a Verified source, or expert review, before release. Format: concept · claim · why it is queued · status.

| Concept | Claim | Why queued | Status |
|---|---|---|---|
| (all spike copy) | One-line structure descriptions in `spikes/lookdev-cell/src/structures.ts` | Spike draft. To be rewritten as content records in M1.2 | closed: rewritten as the 16 records in `app/src/content/concepts/animal-cell/`; spike copy is not used by the app |
| ATP accounting | ≈30–32 ATP per glucose depending on the shuttle; P/O ≈ 2.5 (NADH), 1.5 (FADH₂) | Only Candidate sources so far (C-BERG8-ATP, C-ECAMPUS-OXPHOS) | open (M6) |
| Amoeba locomotion | Actin-based pseudopod extension mechanism | No modern Verified review yet | open (M5) |
| Key-term definitions (all 16 records) | Glossary definitions of general terms: oxidation reaction, pH, Svedberg unit, RNA, protein synthesis, fatty acid, dimer, hydrolytic enzyme ("using water"), macrophage ("immune cell") | Written from general knowledge for readability; not mapped line-by-line to a source. Low risk, but an expert should skim them | open |
| nucleolus | (Omitted) "The nucleolus is not enclosed by a membrane" | We wanted to say it, but S-BIO2E-4.3 is silent and the books that would confirm it (S-MBOC4, S-COOPER2) are Blocked. Left out of the record until a Verified source says it | open (gap) |
| ribosome | (Omitted) the diameter of a eukaryotic/mammalian ribosome in nm | No Verified source gives it. The record uses the E. coli 20–30 nm figure (S-CBBN-machines), labelled as bacterial | open (gap) |
| ribosome | (Omitted) the number of ribosomes in an animal cell | No Verified source. The record compares with E. coli (10⁴–10⁵, S-CBBN-ribo-count) and says our count is chosen for performance | open (gap) |
| (model statements) | Teaching-scale factors (ribosomes and microtubules ~4× real size) and organelle counts quoted in scale notes | These describe *our model*, now in `app/src/scenes/animal-cell/layout.ts` (unchanged from the spike in M1.4; counts pinned by `layout.test.ts`). If sizes or counts change, update the scale notes in ribosome, microtubule, mitochondrion, lysosome and peroxisome | watch |
| plasma-membrane | Integral vs peripheral proteins | S-BIO2E-5.1 calls integral proteins "integrins", which is non-standard. The record says "integral proteins" only and never equates them with integrins | noted |
| lysosome / centrosome | Which cells have lysosomes and centrosomes | The S-BIO2E-4.4 Figure 4.8 caption says most cells lack them, contradicting the text. The records follow the text (animal cells have both); never cite that caption | noted |
| (app copy, M1.5) | True-scale badge and About page sizes | Both said or implied a ribosome is ~25 nm; no Verified source gives a eukaryotic ribosome's size. Reworded to microtubules ~25 nm (S-BIO2E-4.5) and "a bacterial ribosome measures about 20–30 nm" (S-CBBN-machines) | closed |
