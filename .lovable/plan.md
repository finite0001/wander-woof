
# Add Regulation Monitoring Sources for Missing Countries

## Overview
Add regulation monitoring sources for Canada, Mexico, Costa Rica, and Japan to ensure all destination countries in the intake form are covered by the monitoring system.

## Sources to Add

### Canada (2 sources)
- **USDA APHIS - Pet Travel to Canada** (source_type: aphis)
  URL: `https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-canada`
- **Canadian Food Inspection Agency - Importing Pets** (source_type: official)
  URL: `https://inspection.canada.ca/importing-food-plants-animals/pets/eng/1326600389775/1326600500578`

### Mexico (2 sources)
- **USDA APHIS - Pet Travel to Mexico** (source_type: aphis)
  URL: `https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-mexico`
- **SENASICA Mexico - Import Requirements** (source_type: official)
  URL: `https://www.gob.mx/senasica/acciones-y-programas/importacion-de-mascotas`

### Costa Rica (2 sources)
- **USDA APHIS - Pet Travel to Costa Rica** (source_type: aphis)
  URL: `https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-costa-rica`
- **SENASA Costa Rica - Animal Import** (source_type: official)
  URL: `https://www.senasa.go.cr/`

### Japan (2 sources)
- **USDA APHIS - Pet Travel to Japan** (source_type: aphis)
  URL: `https://www.aphis.usda.gov/pet-travel/us-to-another-country-export/pet-travel-us-japan`
- **Japan MAFF - Animal Quarantine** (source_type: official)
  URL: `https://www.maff.go.jp/aqs/english/animal/dog/import-other.html`

## Implementation
A single SQL INSERT will add all 8 sources to the `regulation_sources` table. No code changes are needed -- the existing monitoring system and UI will automatically pick up the new sources.

## Technical Details
- Insert 8 rows into `regulation_sources` with `is_active = true`
- Each row follows the existing pattern: title, url, country, source_type
- The `monitor-regulations` edge function will automatically include these in its next scan
- The Regulation Monitor UI page will display these new sources immediately
