# Session Handover

## Next Session: Phase 5 - Asset Database (Extended)

**Status:** 📋 Geplant, bereit zur Implementierung

---

## Konzept-Übersicht

### Kernfeatures

1. **Generation Sessions** - Pro Pipeline-Durchlauf eine Kachel
   - Alle Zwischenschritte werden gespeichert (nichts gelöscht)
   - Nur finale Versionen werden in der Übersicht angezeigt
   - Komplette History zugänglich in Detail-Ansicht

2. **Reference Templates** - Konsistente Generierungen
   - Sammlung von Bild + Prompt Kombinationen
   - Integration beim Start neuer Generierung
   - GPT-Image nutzt Template als Stil-Referenz

3. **Projects** - Organisation
   - Sessions können Projekten zugeordnet werden
   - Filter nach Projekt

4. **Labels & Filter**
   - User-definierte Tags pro Session
   - Filter nach Labels, Status, Projekt, Datum

---

## Implementierungsreihenfolge (empfohlen)

### Iteration 1: Data Foundation
```
1. types/asset-types.ts           # TypeScript Interfaces
2. services/asset-store.ts        # CRUD Service (JSON-basiert)
3. services/file-store.ts         # File Upload/Download
4. static/data/ Struktur anlegen  # Verzeichnisse
```

### Iteration 2: Session Management
```
1. /api/sessions/*                # REST Endpoints
2. Pipeline Integration           # Auto-Save während Durchlauf
3. pipeline.svelte.ts             # currentSessionId state
```

### Iteration 3: Asset Browser UI
```
1. AssetBrowser.svelte            # Haupt-Gallery
2. AssetCard.svelte               # Session-Vorschau
3. AssetGrid.svelte               # Responsive Grid
4. AssetDetail.svelte             # Detail mit History
```

### Iteration 4: Projects & Labels
```
1. /api/projects/*                # REST Endpoints
2. ProjectSelector.svelte         # Projekt-Auswahl
3. FilterBar.svelte               # Filter-Komponente
4. Label-System                   # Tag-Management
```

### Iteration 5: Reference Templates
```
1. /api/templates/*               # REST Endpoints
2. TemplateManager.svelte         # Template-Verwaltung
3. TemplateSelector.svelte        # In Workflow einbinden
4. /api/generate Integration      # Template als Referenz
```

---

## Datenmodell (Kurzfassung)

```typescript
// Generation Session
interface GenerationSession {
  id: string;
  name: string;
  projectId?: string;
  status: 'in_progress' | 'completed' | 'archived';
  labels: string[];

  generations: {
    images: GeneratedFile[];   // ALLE Versionen
    views: GeneratedFile[];
    models: GeneratedFile[];
    parts: GeneratedFile[];
  };

  finals: {                    // Nur finale IDs
    imageId?: string;
    viewIds?: {...};
    modelId?: string;
    optimizedModelId?: string;
    partIds?: string[];
  };
}

// Reference Template
interface ReferenceTemplate {
  id: string;
  name: string;
  imageUrl: string;           // Referenz-Bild
  prompt: string;             // Basis-Prompt
  tags: string[];
}
```

---

## File Structure

```
static/data/
├── projects.json
├── templates/
│   ├── index.json
│   └── {template-id}/
│       ├── metadata.json
│       └── reference.png
└── sessions/
    ├── index.json           # Für schnelle Filter/Suche
    └── {session-id}/
        ├── metadata.json
        ├── images/          # Alle generierten Bilder
        ├── views/           # Alle Views
        ├── models/          # Alle 3D-Modelle
        └── parts/           # Alle Segmentierungen
```

---

## API Endpoints

| Endpoint | Methods | Zweck |
|----------|---------|-------|
| `/api/sessions` | GET, POST | List (mit Filter), Create |
| `/api/sessions/[id]` | GET, PUT, DELETE | CRUD |
| `/api/sessions/[id]/files` | POST | Datei hinzufügen |
| `/api/projects` | GET, POST | List, Create |
| `/api/projects/[id]` | GET, PUT, DELETE | CRUD |
| `/api/templates` | GET, POST | List, Create |
| `/api/templates/[id]` | GET, PUT, DELETE | CRUD |

---

## UI Components

```
src/lib/components/
├── assets/
│   ├── AssetBrowser.svelte       # Haupt-Gallery
│   ├── AssetCard.svelte          # Session-Vorschau
│   ├── AssetDetail.svelte        # Detail + History
│   ├── AssetGrid.svelte          # Grid-Layout
│   ├── FilterBar.svelte          # Filter UI
│   └── ProjectSelector.svelte    # Projekt-Filter
└── templates/
    ├── TemplateManager.svelte    # Verwaltung
    ├── TemplateCard.svelte       # Vorschau
    ├── TemplateEditor.svelte     # Erstellen/Editieren
    └── TemplateSelector.svelte   # Workflow-Integration
```

---

## Reference Template Workflow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. User startet neue Generierung                            │
│    └── Optional: Template auswählen (TemplateSelector)      │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Bei Bild-Generierung                                     │
│    ├── Prompt = Template.prompt + User-Input                │
│    └── GPT-Image erhält kombinierten Prompt                 │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Bei Bild-Edit (optional)                                 │
│    └── GPT-Image Edit: image_urls = [current, template.img] │
│        → Stil-Konsistenz durch Referenz-Bild                │
└─────────────────────────────────────────────────────────────┘
```

---

## Completed in This Session

- ✅ Phase 4: 3D Segmentation implementiert
- ✅ Konzept für Phase 5 entwickelt
- ✅ PLAN.md aktualisiert mit detaillierten Tasks
- ✅ ARCHITECTURE.md erweitert mit neuem Datenmodell

---

## Git Log

```
66805d3 docs: 📝 update PLAN.md and HANDOVER.md for Phase 4
96f6626 feat: ✨ Phase 4 - 3D Model Segmentation with Hunyuan-Part
1d66cee checkpoint: 📍 before segmentation
0cd2b3c feat: ✨ ActivityLog + WorkflowProgress UI components
```

---

## Notes

- **Keine Löschung**: Alle Generierungen bleiben erhalten, `isFinal` markiert die aktive Version
- **Performance**: `sessions/index.json` für schnelle Filter ohne alle Sessions laden zu müssen
- **Reference Templates**: Können aus erfolgreichen Generierungen erstellt werden

---

*Updated: 2026-01-14*
