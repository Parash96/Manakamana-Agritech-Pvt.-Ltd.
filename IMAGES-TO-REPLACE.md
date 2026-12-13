# Photos to replace with your own

Some sections use licensed stand-in photos from Wikimedia Commons because the Facebook page had no photo of that subject.
They are credited in the footer. Replace each with your own photo when you can: it will make the site more trustworthy.

## How to replace a photo

1. Put your photo in `source-assets/` (for example `source-assets/own/team.jpg`). Landscape, at least 1600 px wide, no filters.
2. In `scripts/images.mjs`, point the name below at your file (e.g. `paddy: { file: 'own/paddy.jpg' }`).
3. In `src/config/site.config.js` → `images`, change its `source` to `'client'` and update the alt text.
4. Run `npm run images`, then `npm run build`.

## Stand-ins in use

| Name | Where it appears | Shows | Photographer | Licence |
|---|---|---|---|---|
| `compost` | Organic Carbon product card + modal, gallery | [Co-compost (5908255324)](https://commons.wikimedia.org/wiki/File:Co-compost_(5908255324).jpg) | SuSanA Secretariat | CC BY 2.0 |
| `hands-soil` | Solution section | [Soil Survey09 (39041768842)](https://commons.wikimedia.org/wiki/File:Soil_Survey09_(39041768842).jpg) | USDA NRCS Montana | Public domain |
| `soil-before` | Why Organic before/after (left) | [Dry cracked soil ground](https://commons.wikimedia.org/wiki/File:Dry_cracked_soil_ground.jpg) | Ibrahim Achiri | CC BY-SA 4.0 |
| `soil-after` | Why Organic before/after (right) | [Germination and humus](https://commons.wikimedia.org/wiki/File:Germination_and_humus.jpg) | Suiseisekiryu | CC0 |
| `dry-terraces` | Problem section | [Tansen, Paddy fields, Rice paddies, Palpa, Nepal](https://commons.wikimedia.org/wiki/File:Tansen,_Paddy_fields,_Rice_paddies,_Palpa,_Nepal.jpg) | Vyacheslav Argenberg | CC BY 4.0 |
| `paddy` | Final call-to-action background | [Farmland in Baluwa](https://commons.wikimedia.org/wiki/File:Farmland_in_Baluwa.JPG) | Skrissh2013 | CC BY-SA 3.0 |
| `paddy-terraces` | Gallery | [Rice fields Nepal](https://commons.wikimedia.org/wiki/File:Rice_fields_Nepal.jpg) | Suman greenheart | CC BY-SA 4.0 |
| `farmer-field` | Gallery | [Farmers Busy on Field near Taudaha, Kathmandu](https://commons.wikimedia.org/wiki/File:Farmers_Busy_on_Field_near_Taudaha,_Kathmandu.jpg) | Saroj Pandey | CC BY-SA 3.0 |
| `vegetable-farm` | Gallery | [Potato field in the hill](https://commons.wikimedia.org/wiki/File:Potato_field_in_the_hill.jpg) | Nirajan_pant | CC BY-SA 3.0 |
| `bone-meal-powder` | Bone Meal product card + modal, gallery | [Meat and bone meal](https://commons.wikimedia.org/wiki/File:Meat_and_bone_meal.jpg) (adapted: resized/cropped) | U.S. Department of Agriculture | Public domain |
| `earthworm` | Gallery | [Earthworms are vital to soil health because they transport nutrients and minerals from below to the surface via their waste, and their tunnels aerate the ground. (25111546355)](https://commons.wikimedia.org/wiki/File:Earthworms_are_vital_to_soil_health_because_they_transport_nutrients_and_minerals_from_below_to_the_surface_via_their_waste,_and_their_tunnels_aerate_the_ground._(25111546355).jpg) | USDA NRCS Texas | Public domain |

## Photos we would most like from you

- **Organic Carbon and Bone Meal packs** (the Organic Carbon card shows a mock-up made from the phosphate packet photo; the Bone Meal card shows a public-domain photo of bone meal powder, 1025 px wide. A sharp photo of your own bone meal, in a scoop or a hand, would be better. The bone meal pack mock-up is kept in `source-assets/packs/`)
- **The original aerial photo of the Dibyanagar site** (the site uses a photo of the brochure page, so it is small)
- **Your team and the production floor**
- **Farmers using Manakamana fertilizer** (with their permission). These would also unlock the testimonials section.
