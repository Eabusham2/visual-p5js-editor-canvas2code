# visual-p5js-editor-canvas2code
made by Eabusham2 with Claude Opus 5.5, Claude Opus 5, Claude Opus 4.6, Claude Sonnet 4.6, Cursor Composer 1.5, ChatGPT Codex, and Google Gemini Pro 3.1 High

desc: Shape Designer → p5.js is a single self-contained HTML file: no build step, no dependencies, no server. Draw on the canvas and it writes the p5.js sketch that reproduces it, live.


by Eabusham2
please star ❤️
feel free to make edits and push commits!!
if u want a feature/change ask in issues i may just do it 😏

## Open it

- **In your browser:** https://eabusham2.github.io/visual-p5js-editor-canvas2code/
- **Download it:** get `p5js-canvas2code.html` from the [latest release](https://github.com/Eabusham2/visual-p5js-editor-canvas2code/releases/latest). It is the whole editor in one file: open it in any browser, and it works offline.
- In this repo the editor is `p5js-canvas2code.html`. `index.html` is the same file, so GitHub Pages opens the editor directly.

A new release is made automatically whenever the editor file changes on `main` (`.github/workflows/release.yml`).

## What changed recently

- **p5.js 2.x:** the code is checked against p5 2.4 (the newest) and 1.11. The p5 version switch now also covers `textWidth`/`fontWidth`, text line spacing and vertically centred text, and LAB colours use the same white point as p5 2.x.
- **Code that matches the canvas:** grey backgrounds in HSL/HSB/LAB, text settings carrying over between shapes, multi-line text placement, extruded shapes and line ends now come out the same in the sketch as in the editor.
- **Colour picker:** the wheel works on white, grey and black; typed values, multi-selection colours and remembered colours are kept; colour changes can be undone.
- **Snap to grid** is a firm snap, like Illustrator's, with a *4px snap at 400+* tick for coarse grids.
- **Copy, cut, paste and duplicate** for the whole selection, from the keyboard or a right-click on a layer.

## Tests

`tests/` drives the editor in headless Chrome (Node 22+ and Google Chrome, nothing to install). Run `tests/run.sh`:

- `compat.mjs` runs the generated sketches on real p5 2.4.0 and 1.11.13 and compares them pixel by pixel with the editor.
- `appcheck.mjs` checks the editor itself: text layout, the text cursor and LAB colours.
- `editing.mjs` uses real mouse and keyboard input on the colour picker, saving, grid snapping, copy/paste, duplicate and the layers menu.

## Potential future

Ideas that are not built yet, starting with multiple artboards (split, tab and browser views): [potential-future.md](potential-future.md).

## Features

This is the in-app guide (the **?** button in the editor), copied here.

### Basics

Shape Designer is a visual editor that generates live p5.js code. Draw shapes on the canvas and see the equivalent JavaScript update in real time below.

- **Toolbar** (top): drawing tools, default colors, canvas size, grid, and export options.
- **Sidebar** (right): properties for the selected shape, layer list, and template images.
- **Select** (<kbd>V</kbd>): click to select, drag to move, drag outline handles to resize. Hold <kbd>V</kbd> for temporary Select from any tool.
- **Pan** (<kbd>H</kbd>): drag to pan, scroll to zoom. Hold <kbd>H</kbd> or <kbd>Alt</kbd> for temporary Pan.
- **Undo/Redo**: <kbd>Ctrl+Z</kbd> / <kbd>Ctrl+Y</kbd> or <kbd>Ctrl+Shift+Z</kbd>. On a Mac these are shown and work as ⌘. Turn on the History panel to jump several steps at once.
- Click a shape **twice within 5 seconds** (when not on Select or Pan) to switch to that shape's tool — a double-click works too, but the clicks can be slow and far apart.
- **Multi-select:** with Select, drag on empty canvas to rubber-band, or Shift/Ctrl+click objects to add and remove them.
- **Copy, cut, paste, duplicate:** <kbd>Ctrl+C</kbd> / <kbd>Ctrl+X</kbd> / <kbd>Ctrl+V</kbd> / <kbd>Ctrl+D</kbd>, or right-click a layer — see [Copy, paste and duplicate](#copy-paste-and-duplicate).
- **Freehand** (<kbd>F</kbd>): sketch a stroke; crossing your own line turns that loop into a smooth shape.
- Right-click any tool or button to jump to its section in this guide.

### Canvas

Central drawing area. Size is set by W and H in the toolbar. With a shape tool, **double-click** to open the Add Shape dialog for precise dimensions, position, and fill color; single click selects the shape underneath. **Drag** to draw with the current toolbar defaults — the point you press stays pinned as a corner of the new shape and only the edges you push out move, so nothing drifts under the cursor while snapping. The shape preview on the canvas behind the dialog stays at **50% opacity** until you click Add to confirm. With Select, drag the body to move; drag outline edges or corners to resize; drag the rotate handle above the shape or the outside corner arcs to rotate; drag on empty canvas to rubber-band several objects at once.

### Toolbar

**Left:** tool buttons (Pan, Select, Lasso, Eyedropper, Rect, Square, Ellipse, Circle, Arc, Triangle, Quad, Line, Arrow, Polygon, Star, Pen, Line Pen, Brush, Freehand, Pixel, Text, Vertical Text, Point, Shape Builder, 3D, and three DOM buttons — text field, type box, button). **Shift+click** a shape tool to open the Add Shape dialog with the shape centered on the canvas. **Defaults:** Fill, Stroke, Stroke weight; ∅ toggles for no fill/no stroke. **Master opacity** affects all shapes. **Tool options:** sides (polygon/star), arc angles, brush size/shape, freehand smoothing, font. **Canvas:** W, H, BG color. **Options:** Outline pad, Box0 (pad-0 bounds box), Snap (edges, grid, and equal spacing/margins), Pts, Prop (proportional resize), Click-switch, History panel, 3D mode, Move, Grid, Rulers, Unit, Pan (L/R/Shift), Theme, Lang. Two of those are **drop-down panels** rather than a row of controls: **Grid…** (size, subdivisions, opacity, colour, Lines/Dots, workspace grid, stacking) and **Theme…** (scheme, accent, Dark/Light/Auto, frosted glass). Only the switches worth reaching for mid-drawing stayed in the bar itself — Grid and Snap. A panel closes on <kbd>Esc</kbd>, on the ✕, or on the next press anywhere else, and that press still reaches whatever it landed on, so clicking straight from a panel onto the canvas draws. The **⋮⋮ grip** at the very start of the bar drags the whole toolbar to another edge of the window — see [Moving the panels around](#moving-the-panels-around). **Per-tool options** appear next to them as you switch tools: polygon sides, star points, arc angles, brush size, freehand smoothing, font, arrow Snap°/Thick%, shape-builder Smooth, 3D primitive (nine of them) /Depth/rX/rY, and DOM Hint/Style. The bar reads left to right in the order the work goes: the tools, then **that tool's own options** immediately after them, then appearance, then how objects behave, then the document, then the view, then preferences, then the actions on the far side. It wraps one control at a time, so each row fills to the edge and a group can straddle two rows; a thin divider marks where one group ends and the next begins, and a labelled control is never split across the break. **Right:** Undo, Redo, Clear, Reset, Export PNG, Import Image, Export/Import Save, GitHub, About (i), Help (?).

### Sidebar

**Properties:** when a shape is selected, edit type, position (X/Y), size (W/H or D), fill, stroke, dash, opacity, rotation, and type-specific fields. Click the Fill or Stroke color swatch to open the custom color picker. **Layers:** drag to reorder, click to select, lock/hide/rename. Folder support for grouping. Right-click a layer (long-press on a touchscreen) for Duplicate, Copy, Cut, Paste and Delete — see [Copy, paste and duplicate](#copy-paste-and-duplicate). **Guides** and **History** panels appear above Properties when they are switched on. **Templates:** reference images with opacity and show/hide for tracing. With none loaded the panel collapses to its header — just the master opacity and a **+ Add** button — and drops to the bottom of the sidebar so it is not holding an empty strip open; it moves back into its usual slot between Properties and Layers as soon as an image is imported. The bar across the top of the sidebar carries a **⋮⋮ grip** for dragging the whole column to another edge, a **Reset panel sizes** button that hands the width and the panel heights back to the automatic layout, and a **⧈** button that pops the column out into a floating window — all covered in [Moving the panels around](#moving-the-panels-around).

### Panels

**Code panel** (bottom): live p5.js code; noLoop, Hide defaults, Comments, Output (Sketch or Array), push/pop (Auto / Always / Never) and — in a non-English interface — the Code lang cycler; Copy and Download JS. *Hide defaults* means "do not repeat a fill, stroke, weight or text setting (font, size, line spacing, alignment) that is already in effect", which is safe: a call is only skipped when it matches what the sketch has actually set, never merely because it matches this editor's own defaults. **Color panel**: opens from Fill/Stroke swatches or toolbar color inputs. Full custom picker with hue wheel, saturation/value box, RGB/HSL/HSB/CMYK/LAB tabs, hex input, swatches, and web colors.

### Opening a saved project

When there is work saved from last time, the first thing you see is a choice: **Continue** loads it, **Reset** clears everything and puts the options back to their defaults, and **Clear canvas** throws away the shapes and images but keeps your settings. The saved project is already drawn behind the panel, so you can see what you are deciding about.

The three buttons are the only way out — clicking the backdrop does nothing, so a stray click on the way to a button cannot skip the decision. And when there is nothing to decide the panel does not appear at all: a saved project with no shapes, no images, no guides, no swatches and every option still at its default is simply loaded, because all three buttons would have led to the same blank canvas.

### Moving the panels around

The **toolbar** and the **panel column** can both be moved to a different edge of the window. Each carries a small **⋮⋮ grip** — at the start of the toolbar and at the top of the panel column. Drag a grip and the four edges of the window light up as drop targets; let go over one to dock there. The toolbar can go to the top, left, right or bottom; the panels to the right, left, top or bottom. Docked to a side the toolbar becomes a narrow multi-column palette that scrolls; docked to the top or bottom the panels lay themselves out side by side across the width. **Double-click** a grip to send that bar back where it started. A grip that is pressed and released without moving does nothing, so a stray click can never rearrange the window.

**Popping the panels out:** the **⧈** button beside *Reset panel sizes* lifts the panel column out of the edge and into a floating window you can drag by its title bar and resize from its bottom corner. It is a button and never a drag, so it cannot happen by accident, and it changes nothing about the panels themselves — the same controls, in the same order, doing the same things. **⇲ Dock** on the floating panel puts it back on the edge it came from. The layout is saved with the project.

**Sizes look after themselves.** The panel column and the Properties panel are sized from the window and from how much the property form actually needs, and they re-size when the window changes or you zoom the page with <kbd>Ctrl</kbd> <kbd>+</kbd> / <kbd>Ctrl</kbd> <kbd>-</kbd>. Drag a resizer yourself and that dimension is yours from then on — nothing will overrule a size you set by hand. *Reset panel sizes* hands them back to the automatic layout. The code panel header shrinks in steps as the window narrows, dropping its labels before its controls, so Copy and Download JS stay reachable.

### Color Picker

Switch Fill or Stroke at top. Use the hue wheel and saturation/value box for intuitive picking, or RGB/HSL/HSB/CMYK/LAB sliders for precise values. Enter hex codes directly. Swatches save colors for reuse. Web colors grid for quick presets. Apply sets the current shape or the default for new shapes. **Add Shape dialog:** Click the Fill swatch to open the full custom color picker and choose a color before adding the shape.

- **Picking a hue on a white, grey or black shape** gives you that hue at full strength (and full brightness, from black) — those colours have no hue of their own to keep, so a click on the wheel used to change nothing. The wheel and the square also remember the hue while you drag through black or grey, instead of jumping back to red.
- **Typing a value** — a hex code, or a number in any of the slider boxes — is kept however you close the picker: with ×, with <kbd>Esc</kbd>, or by clicking the canvas. A full six-digit hex applies the moment it is typed.
- **Several shapes selected:** a colour you pick goes on all of them. Only what you changed is copied across — change the fill and each keeps its own stroke and rotation.
- **Undo:** each time you open the picker is one step, however much you drag inside it, so <kbd>Ctrl+Z</kbd> takes the whole colour change back at once.
- **What is saved:** shape colours, the toolbar default colours, your swatches, and the colours remembered with the *this type* ticks in Properties are all kept with the drawing and come back after a reload.
- Using the picker — or any panel — never deselects the shape you are colouring. Only a click on the empty workspace around the artboard does that, as in Illustrator.

### Copy, paste and duplicate

- <kbd>Ctrl+C</kbd> copies the selection, <kbd>Ctrl+X</kbd> cuts it, and <kbd>Ctrl+V</kbd> pastes it directly above the selected layer (or on top of everything when nothing is selected). Each paste steps one place further down and right, so repeated pastes fan out instead of stacking invisibly; a cut pastes back exactly where it came from the first time.
- <kbd>Ctrl+D</kbd>, or **Dup** in Properties, duplicates the selection one step down and right and puts the copy directly above the original — in the same folder — rather than on top of everything.
- All of them work on the **whole selection**, keep the shapes’ order and spacing, select the new copies, and are one undo step. Every kind of shape copies, brush strokes and pixel art included.
- **From the layers panel:** right-click a layer (long-press on a touchscreen) for *Duplicate, Copy, Cut, Paste* and *Delete*. Right-clicking a layer that is not selected selects it first; right-clicking one that is acts on the whole selection. *Paste* there puts the copy directly above that layer, in its folder. On a locked layer only Paste is offered.
- **Between tabs:** copied shapes also go on the system clipboard, so they paste into the editor open in another tab or window.
- With text selected on the page — in the code panel, say — <kbd>Ctrl+C</kbd> copies the text as usual, and inside a text box the keys edit the text, not the drawing.
- With Snap to grid on, copies step by one grid space so they stay on the grid.

### Rulers, Guides & Units

**Rulers** (toolbar checkbox) run along the canvas and are labelled in the current unit. The dropdowns beside the checkbox move the horizontal ruler to the **top or bottom** and the vertical one to the **left or right**. The artboard span is shaded on each ruler, 0 and the far edge are marked in purple, and a cyan tick tracks the cursor.

**Guides:** drag out of either ruler to drop a guide, then drag it again on the canvas to move it. Guides snap to shape edges and centres, the canvas bounds, other guides and the grid, and shapes snap to guides in turn. Drag a guide off the artboard to delete it, or click the corner box where the rulers meet to clear them all. The **Guides panel** in the sidebar lists every guide with an editable position (in the current unit, with the pixel value beside it), plus +H, +V and Clear buttons. Guides are saved with the project and never appear in exported PNGs or generated code.

**Units:** choose px, pt, in or cm. Physical units reveal a **PPI** box (labelled PPCM for centimetres) with 72, 96, 150 and 300 presets — 72 is the default. Units drive the rulers, guide positions and the position/size readouts, and those readouts show the pixel equivalent in brackets. Font size and stroke weight stay in pixels on purpose: they are pixel values in the generated p5 code. Double-click a ruler to cycle units quickly.

### Touch & stylus

Everything works with a finger or a pen as well as a mouse. **One finger** is the cursor: drag to draw, to move a shape, to pull a handle, to pull a guide off a ruler or to drag a panel edge. **Two fingers** zoom and move the view together — pinch to zoom about the point between them, slide to pan — and the document point you started under your fingers stays under them the whole way.

**Double-tap** is a double-click, so it opens the Add Shape dialog on a shape tool and finishes a pen path. **Press and hold** for about half a second is a right-click, which is otherwise out of reach on a touchscreen; a badge says so the first time it happens. Bringing a second finger down part-way through a drag calls that drag off rather than leaving half a shape behind — the gesture was clearly meant as a pinch.

A **stylus** is treated as the more precise instrument: while its tip is on the glass every finger touch is ignored, so resting your hand on the screen while drawing does not move the canvas or start a second shape. That guard lapses about a quarter of a second after you lift the pen, which is short enough that a two-finger zoom straight after a stroke still works.

On a touchscreen the small controls — the ▲▼ steppers, tool buttons and layer-row buttons — are given a larger hit area than the cursor version needs, without changing how they look.

### Zoom

Zoom HUD (top-left of canvas): − / 100% / +, Fit, 100%, Center. The position label at top-right shows the cursor, or the centre of the selection.

**Scrolling the wheel over the workspace zooms**, in or out around the pointer — the point under the cursor stays exactly where it is, so you zoom into what you are looking at rather than into the middle of the artboard. *Scroll* in the Pan group switches the plain wheel to **panning** instead (with <kbd>Shift</kbd> for sideways), and <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + scroll zooms whichever of the two is chosen. A **trackpad or touchscreen pinch** zooms as well, anywhere in the workspace — it does not have to start on the artboard.

### Select (V)

Click a shape to select it. Drag the body to move. Drag outline edge handles to resize; drag corner handles for width/height. Resizing pins the handle **opposite** the one you grabbed, so the far edge stays put instead of the shape drifting — hold <kbd>Alt</kbd> (or Ctrl) to scale from the centre instead, as in Illustrator. A **side** handle changes only its own axis; the Prop option applies to corner handles, and Shift is what makes a side drag proportional. Grabbing any handle or anchor keeps the offset you grabbed it at, so nothing jumps under the cursor when you press. **Tilt** in the toolbar — or holding <kbd>Tab</kbd> while you drag — makes a side or corner drag *turn* the shape as well, so that edge keeps pointing at the cursor and artwork can be lined up with something at an angle in one gesture instead of resize-then-rotate. The handle opposite the one you are dragging stays pinned throughout, and <kbd>Shift</kbd> steps the tilt in 15°. On a **rotated** object the selection box turns with it and stays wrapped around the artwork, with the eight handles on its own corners and edges rather than on a level box drawn around the outside; the faint level box behind it is the object's screen-aligned extent, which is what snapping and the rubber band use. Drag the rotate handle above the shape or the small corner arcs outside the outline to rotate. Two toolbar ticks change what a side or corner drag does. **Tilt** resizes *and* turns, so the edge you are holding keeps pointing at the cursor. **Turn** is the no-stretch version: the shape swings round the opposite handle and its size never changes, which is the quickest way to line an edge up with something without redrawing it. Either way the opposite handle stays pinned to the pixel and <kbd>Shift</kbd> steps the angle in 15°. <kbd>Tab</kbd> held during the drag always does the other thing: it adds the tilt when the drag would only stretch, and gives the stretch back when Turn has locked the size. While you turn, the badge reads out the angle and, in brackets, how far you have moved from where you started. <kbd>V</kbd> works both ways: tap it to switch to Select for good, or hold it from any other tool for temporary Select. Click a shape twice within 5 seconds (when not on Select/Pan) to switch to that shape's tool — the two clicks do not have to be a fast double-click. Bezier paths switch to Pen, straight-vertex paths to Line Pen. Locked layers show an amber outline: a locked layer cannot be selected — not by clicking it, not with the rubber band or lasso, and not by clicking its row in the Layers list — and the arrow keys skip it too. Unlock it with the 🔒 button on its layer row first.

**You edit what you are pointing at.** Anchor dots are drawn for every visible object, but while the cursor is over a piece of artwork only that object's anchors — and those of whatever is already selected — can be grabbed, so a stray dot belonging to something else cannot take the click and reshape the wrong object. Over empty canvas any visible anchor is fair game, which keeps bezier handles that stick out past their shape reachable.

**Alt-drag a shape to duplicate it.** The original stays exactly where it was and the copy comes away under the cursor, as in Illustrator; with several objects selected the whole selection is copied, and the copies end up selected so you can keep going. Alt still pans everywhere it is not over artwork, and under every drawing tool.

**A drag does not stop at the edge of the canvas.** Draw, move, resize, rotate, tumble, rubber-band or lasso your way straight off the artboard and out over the panels: the gesture keeps following the pointer and finishes wherever you let go, so a shape can be sized well past the edge and a turn can be carried round without running out of room.

**Escape cancels whatever you are dragging.** Part-way through drawing, moving, resizing, rotating or pulling an anchor point, press <kbd>Esc</kbd> and the artwork goes straight back to how it was before you pressed the mouse — the abandoned move is not added to the history, so it costs you nothing and does not need undoing afterwards. With nothing being dragged, <kbd>Esc</kbd> deselects as before.

**Selecting several objects:** with Select active, **drag on empty canvas** to draw a rubber-band box — every object it touches is selected. **Shift+click** or **Ctrl+click** an object to add it to (or remove it from) the selection; hold the same key while dragging a box to add the box's contents to what is already selected. Dragging any selected object — by its body or its centre dot — moves the whole group, and Delete, the arrow keys, and the Del button all act on every selected object. The same <kbd>Shift</kbd> that adds an object also **constrains a drag to one axis**: press and drag rather than press and release, and the move locks to horizontal or vertical, whichever you have travelled furthest along. The key is read as you go, so you can reach for it part-way through a drag and let go again to free the other axis, and snapping will not pull the locked axis off. The last object you picked stays the **primary**: it keeps the resize and rotate handles, and the Properties panel shows its values (with a *+N more* hint). Hidden and locked layers are skipped. <kbd>Esc</kbd> or a click on empty canvas clears the selection. If **Pan: Shift** is enabled, Shift+drag pans instead, so use Ctrl+click to multi-select.

**Click-switch** (toolbar option): when on, a single click on any object instantly switches selection. When off, the first click deselects and a second click selects — useful to avoid accidental selection switches.

**Move toggle** (toolbar): when enabled, clicking an existing object with any draw tool selects and drags it instead of drawing a new shape. Clicking empty canvas still draws normally.

### Eyedropper (I)

Copies **appearance** between shapes — fill, stroke, stroke weight, dash, opacity and gradient. Position, size and shape type are never touched, so you can paint a rectangle with a star’s look and it stays a rectangle. Between two text shapes the font, size, leading, alignment and letter angle come along as well; onto anything else they are left behind.

**Select the shape you want to change first**, then pick up the Eyedropper and click the shape whose look you want. With several objects selected, one click paints all of them. Hold <kbd>Alt</kbd> to run it the other way round — the selected shape’s appearance is pushed *onto* whatever you click, so you can style a run of shapes without reselecting between each one.

With **nothing** selected, clicking a shape loads its fill, stroke and weight into the toolbar defaults instead, so the next shape you draw comes out matching. Clicking empty canvas does nothing at all: losing the shape you were about to paint would be the opposite of helpful. Every use is a single undo step.

### Pan (H)

Drag on the canvas to pan; scroll to zoom. <kbd>H</kbd> works both ways: **tap** it to switch to Pan for good, or **hold** it (or <kbd>Alt</kbd>) from any tool for temporary Pan and let go to return to what you were using. Right-click drag can also pan if enabled in options.

### Adding shapes

**Double-click** on the canvas with a shape tool to open the Add Shape dialog—a translucent, see-through panel so you can view the canvas behind it. All existing shapes dim to 50% and the preview of the new shape appears at **50% of its Opacity slider value** so you can see placement on the canvas. **Shift+click** a shape tool button, or **hold a shape hotkey (R, S, E, C, T, A, P) for 3 seconds**, to open the dialog with the shape centered on the canvas. When the dialog is open, clicking outside: single click does nothing; **double-click** cancels; **triple-click** confirms. Set **X, Y** position (editable). Choose **Fill** color with the inline color picker or advanced button. **Drag the shape in the mini preview** to reposition it; X and Y update live. Adjust dimensions (W, H, D, R, Rnd, Sides, Pts, In%, S°, E°) with number inputs and sliders. If you drag past a small distance, the shape is created by drag instead. Hover field labels for tooltips. Polygon and Star have preset buttons for quick ratios.

### Rectangle (R)

Double-click to add (opens dialog with X, Y, W, H, Rnd, Fill); or drag to draw. The **Prop** checkbox in the toolbar decides what a drag does: with it on — which is the default — a plain drag comes out **square** and <kbd>Shift</kbd> frees the ratio, and with it off a plain drag is free and <kbd>Shift</kbd> makes it square. The same rule covers Ellipse, Arc, Triangle, Polygon and Star; Quad and the DOM controls are never constrained, since neither is square by nature. Set corner radius (Rnd) in the dialog or in properties. Use 4:3, 16:9, φ ratio buttons in properties for aspect presets.

### Square (S)

Double-click to add (opens dialog); or drag to draw. Width and height stay equal. Use properties to resize. Corner radius in dialog or properties.

### Ellipse (E)

Double-click to add (opens dialog); or drag to draw. Width and height are independent, but the **Prop** rule from Rectangle applies: with Prop on a plain drag gives you a circle and <kbd>Shift</kbd> lets the two axes differ. Resize via outline or properties. 4:3, 16:9, φ ratio buttons in properties.

### Circle (C)

Double-click to add (opens dialog with center X, Y and diameter); or drag to draw by diameter. Diameter is editable in properties.

### Triangle (T)

Double-click to add (opens dialog); or drag to create. In Select mode, drag the vertex points to reshape. Lock and link in properties for equal W/H. 4:3, 16:9, φ ratio buttons available.

### Line (L)

Click for first point, drag to second, release. Two-point line only. Stroke color and weight apply.

### Arc (A)

Double-click to add (opens dialog with angles and mode); or drag to draw. Set start and end angle (S°, E°) and mode (PIE/CHORD/OPEN) in the toolbar or dialog. Edit in properties.

### Point (.)

Click to place a single point. Size is the stroke weight. No fill; stroke color applies.

### Polygon (P)

Double-click to add (opens dialog for sides and radius); or set sides (3–30) in toolbar and drag to create. Preset buttons (△3, □4, ⬠5, ⬡6, ⬡8) in dialog. Resize via outline or properties; lock for equal W/H.

### Star (*)

Double-click to add (opens dialog for points, inner %, radius); or set points and inner % in toolbar and drag to create. Preset buttons (★5, ★6, ★4, ★8) in dialog. Resize and lock like polygon.

### Bezier Pen (N)

Click to add points; drag after a click to create curved (Bezier) segments. Click the first point again to close the path. Double-click on a segment to insert a new point — inserting is blocked if the click is within 12px of an existing node. Clicking near an existing point toggles it between hard (corner) and soft (smooth) without adding a new point. Paths can be closed in properties.

### Line Pen (K)

Click to add straight segments. Click the first point to close, or double-click to finish an open path. New points are blocked if they would land within 12px of an existing node to prevent duplicate overlapping points.

### Brush (B)

Freehand draw with circle or square stamps. Set size and shape in toolbar. Stroke is disabled; fill is used. 4:3, 16:9, φ ratio buttons in properties.

### Freehand Shape (F)

Draw freely with the mouse held down. The moment the stroke **crosses itself**, the loop that just closed becomes a smooth closed bezier shape and everything drawn before it is dropped. Keep drawing and each further crossing makes another shape: the moment a loop is taken, the stroke begins again from wherever the cursor is next, so no stray line is left trailing back across the shape you have just made. A stroke that never crosses itself is kept as an **open freehand curve** instead, so the tool doubles as a plain sketching pen.

**Smooth** (toolbar): 0 keeps every wobble and joins points with straight corners; higher values average the hand jitter out of the run before simplifying it, so the curve follows the line you meant to draw rather than wandering through the noise, and corners you actually drew are kept sharp. While drawing, the faint dashed line is your raw stroke and the solid line previews the result through the same pipeline, so the preview is not a different curve from what you get. <kbd>Esc</kbd> cancels the stroke in progress. The result is an ordinary bezier path — editable point by point, and exported as p5 `vertex`/`bezierVertex` calls.

### Pixel (X)

Paint grid cells on the canvas. Left-click to paint with current fill; right-click to erase. Grid size follows the grid option. First click selects or creates a pixel layer.

### Text (W)

Click to place; drag to set initial size. Double-click to edit text; Shift+Enter for new line, Enter/Esc to confirm. Change font, size, alignment, leading, letter angle in properties.

### Vertical Text (Shift+W)

Same as Text; letters stack vertically. Adjust angle and spacing in properties. Double-click to edit.

**Selecting text** works as you would expect: drag, double-click a letter, or hold Shift with the arrow keys, and the highlight is painted on the canvas behind the actual stacked glyphs — one cell per selected character, tilted to follow the column angle. The caret is drawn perpendicular to the column between characters and along it at the ends.

### Undo

Revert the last action. Shortcut: Ctrl+Z (Cmd+Z on Mac). Supports multiple undo levels.

### Redo

Reapply after Undo. Shortcut: <kbd>Ctrl+Y</kbd> or <kbd>Ctrl+Shift+Z</kbd> (⌘ on Mac, where every shortcut in this guide shows the Mac symbols automatically). See also the History panel for jumping several steps at once.

### Clear

Remove all shapes and template images. Asks for confirmation. Does not reset options.

### Reset

Clear all shapes and images and reset all options to defaults. Resets first-use pulsate on i and ?. Asks for confirmation.

### Export PNG

Download the canvas as a PNG image at current view size and zoom.

### Import Image

Add a reference image as a template layer for tracing. Adjust opacity and size. Toggle visibility with the eye button.

### Export Save

Download the project as JSON to open later. Includes shapes, layers, templates, and options.

### Import Save

Load a previously exported JSON project. Merges or replaces depending on context.

### Help (?)

Opens this guide. Right-click any tool or button to jump to its section. Use Escape to close.

### Lasso Select (Q)

Draw a freehand loop around the objects you want. The loop closes itself when you let go, and everything it encloses is selected. **Shift** or **Ctrl** while starting the loop adds to the current selection instead of replacing it. Hold **Alt** to select only objects that sit *entirely* inside the loop — without it, anything the loop touches is caught. Hidden and locked layers are skipped, and in isolation mode only the isolated shapes can be picked up. <kbd>Esc</kbd> abandons a loop in progress.

### Arrow (G)

**Press where the tail goes and drag to where the point should land** — the cursor is the arrow tip the whole way, at any angle. **Snap°** in the toolbar snaps that angle to a set increment (15° by default; 0 turns snapping off) and holding <kbd>Shift</kbd> gives a free angle, the same way the Prop option inverts with Shift. **Thick%** sets thickness as a percentage of length. The badge shows length and angle while you drag.

In Properties, **Head** is the head length as a fraction of the width, **Shaft** is the bar thickness as a fraction of the height, **Double** puts a head on both ends and **Flip** reverses it. Clicking an arrow hits the arrow itself rather than its bounding box, so the empty corners let a click through to whatever is underneath. It exports as a `beginShape()` / `vertex()` / `endShape(CLOSE)` polygon with the drag angle emitted as a `rotate()`, so no extra p5 library is needed.

### Shape Builder (Shift+B)

Illustrator-style combining. Pick the tool and **drag a line across two or more shapes**: every shape the line passes through is merged into a single bezier path. Hold **Alt**, or drag with the **right mouse button**, and the shapes the line crosses are instead cut out of the first one it touched. The stroke is green for combine and red for subtract while you drag.

**Pathfinder buttons** appear in Properties whenever two or more shapes are selected:

- **Unite** — one path around the outside of everything selected (combine paths).
- **Minus** — the bottom shape with every shape above it cut out of it (delete shapes from overlaps).
- **Intersect** — keeps only the region every selected shape shares (create shapes from overlaps).
- **Exclude** — keeps the parts covered an odd number of times, so overlaps are punched out.
- **Merge** — flattens the selection into one path per colour, dropping whatever is hidden behind the shapes above it.

Every operation replaces the originals with bezier paths and is a single undo step. **Line → Rect** (Properties, when a line is selected) turns a line into a rotated rectangle whose height is its stroke weight, so it exports as `rect()` instead of `line()`.

**Smooth** in the toolbar controls how closely the result follows the traced outline: 0 follows it exactly, higher is looser. Curves stay curves and corners stay square — a turn is hardened only when it is one its neighbours do not share, or when it is past 70° outright. A union of two rectangles therefore comes out with four sharp corners, while a union of two circles stays round to a fraction of a pixel. Comparing an actual union against the true outline, the fitted path is within about a quarter of a pixel on average.

The operations run on a rasterised copy of each shape, which is why ellipses, arcs, stars, text and brush strokes all combine correctly where analytic clipping would need a special case per type. Very thin slivers may be lost at extreme sizes; if that matters, scale up before combining.

### 3D primitives (3)

Drag to place a 3D primitive, chosen from the **3D** dropdown that appears in the toolbar. Five are p5 **WEBGL** calls — `box`, `sphere`, `cylinder`, `cone`, `torus` — plus `plane` and `ellipsoid`, and two built as custom geometry: **prism** and **pyramid**, which are emitted as `beginShape(TRIANGLES)` with every vertex written out. Prism and pyramid carry a **Sides** field in Properties (3–24) for how many faces run round the axis.

The editor canvas is 2D, so each primitive is drawn as a genuine orthographic projection of its own mesh: the faces are sorted back to front, the ones turned away from you are dropped, and curved surfaces show only their silhouette rather than every tessellation seam. Turn a shape and it really turns — the outline changes shape, not just its proportions.

As soon as one 3D shape exists, `createCanvas()` gains the `WEBGL` flag and `draw()` starts with `translate(-width / 2, -height / 2)`, because WEBGL puts the origin at the centre of the canvas. Each primitive is then wrapped in its own `push()`/`translate()`/`pop()`. **Depth** in Properties is the Z size (a sphere ignores it — it only has a radius, and a plane has no depth at all); a torus also gets a **Tube** radius, and a prism or pyramid a **Sides** count. Delete the last 3D shape and the sketch goes back to a plain 2D canvas.

**Turning it in space** can be done three ways. Type into *rX*, *rY* and *rZ* in Properties, which become `rotateX()` / `rotateY()` / `rotateZ()` in the sketch and are applied in that order. The same three boxes sit in the toolbar’s 3D options, where they drive the selected primitive and set the starting pose for the next one you draw. Or grab the dashed **tumble ring** drawn around a selected primitive and drag: sideways turns about Y, up and down about X, two pixels of drag per degree, and holding <kbd>Shift</kbd> while you drag the ring **twists** it about Z instead. The ring is the outer circle — the two ellipses inside it are a gyro showing the pose, not a handle. Or press **Tumble in 3D** in Properties to arm the gesture and then drag anywhere on the canvas; <kbd>Esc</kbd> or pressing the button again stops it. A small red/green/blue axis cross in the middle shows which way each axis is pointing, and **Reset** puts all three angles back to zero.

**With the 3D tool armed the primitive under the cursor is what you are working on:** dragging its body turns it, its handles resize it, and its ring is right there. Hold <kbd>Ctrl</kbd> while you drag to put a *new* primitive down instead, including on top of the one you were posing. Under [Select](#select-v) the same drag moves the object rather than turning it, so arranging and posing never fight each other.

<kbd>3</kbd> follows the same tap-or-hold rule as <kbd>V</kbd> and <kbd>H</kbd>: **tap** it to switch to the 3D tool for good, or **hold** it from any tool and drag a primitive to turn it, letting go to return to what you were using. That is the quick way to twist something while you are in the middle of drawing or selecting, without hunting for the ring.

Its selection box is measured from the **projected solid** — the shape you can see, depth and turn included — not from the flat footprint underneath it, so the outline and its padding stay wrapped around the artwork at any pose, and a click lands on it wherever it is painted. A 3D primitive shows only its centre dot rather than corner anchors: there is nothing sensible for a corner anchor to do on a solid, and the eight resize handles and the numeric fields cover the job.

**How it comes out in code** is set by *Code* in the 3D toolbar options. **3D** writes p5's real `box()` / `sphere()` / `cylinder()` / `cone()` / `torus()` / `plane()` / `ellipsoid()` on a WEBGL canvas, with prism and pyramid as `beginShape(TRIANGLES)` geometry. **2D** writes the view you are looking at as ordinary flat shapes and the sketch stays a plain 2D canvas — no WEBGL, no origin shift. It always reaches for the simplest call that reproduces the outline: a square-on box or plane is a `rect()`, a sphere is always a `circle()`, an upright ellipsoid an `ellipse()`, an upright cone a `triangle()`. Only a genuinely tilted solid needs more — a flat-faced one is written as its visible faces, a curved one as a single `beginShape()` outline, and a torus as an outline with `beginContour()` cutting the hole out of it.

This is separate from [3D mode](#3d-mode--extrusion), which fakes depth on ordinary 2D shapes.

### DOM elements (D)

Three toolbar buttons sit side by side: **Text field** (⌨), **Type box** (▤) and **Button** (🔘). Drag to place one over the sketch. <kbd>D</kbd> picks the text field and <kbd>Shift+D</kbd> cycles through the three.

They are drawn here as flat mocks so you can position them against your artwork; the generated sketch creates the genuine element in `setup()` with `createInput()`, `createElement('textarea')` or `createButton()`, then calls `.position()` and `.size()` to match what you laid out.

In Properties, **Value** is the starting text (the caption for a button), **Hint** becomes a `placeholder` attribute, **Cap** is an optional label drawn above the control, and **Style** — *plain, rounded, pill, dark* — is emitted as `.style()` calls and drawn on the mock too, so the preview matches the page. A button also gets an **onClick** tick that writes an empty `mousePressed()` handler for you to fill in. The toolbar carries defaults for Hint and Style that every new control picks up. Naming a layer gives its variable a readable name in the generated code.

### DOM · Type box

A multi-line `textarea`, created with `createElement('textarea')`. Everything in the **DOM elements** section applies — same Value, Hint, Cap and Style controls, same mock preview. <kbd>Shift+D</kbd> cycles to it.

### DOM · Button

A clickable button, created with `createButton()`. **Value** is its caption. Tick **onClick** in Properties and the sketch gains an empty `mousePressed(() => { })` block wired to it. Everything else matches the **DOM elements** section. <kbd>Shift+D</kbd> cycles to it.

### Isolation mode

**Double-click a shape with the Select tool** to isolate it, or use the **Isolate** button in Properties. Everything else drops to 22% opacity and stops responding — clicks, rubber-band, lasso and snapping all ignore it — so you can work on one object in a crowded drawing without catching its neighbours. If the shape lives in a layer folder, the whole folder is isolated together.

A badge across the top of the canvas shows what is isolated. Click the badge, press <kbd>Esc</kbd>, double-click empty canvas, or press the Properties button again to leave. Undo and redo leave isolation automatically. Isolation is a view state — it never changes your artwork or the generated code.

### History panel

Tick **History** in the toolbar options to show it in the sidebar. Every undo step is listed newest-first with a short label of what it was — Unite, Merge, Line → Rect, Edit and so on. **Click any row to jump straight to that point**: rows above *Current* are steps you can still redo (shown dimmed), rows below are steps to undo. **Clear** forgets the history without touching the artwork. The list holds the last 50 steps, the same limit undo has always had.

### Interface themes

The **Theme…** button in the toolbar opens a panel that restyles the app itself — *Midnight, Slate, Carbon, Forest, Rose, Ocean* and *Custom*. The colour swatch sets the **accent**; picking one switches the scheme to Custom. The **Dark / Light / Auto** dropdown inverts the interface between dark and light surfaces, keeping the accent; **Auto** is the default and follows your system appearance, switching live if you change it while the page is open. **Frosted glass** makes panels, popups and tooltips translucent with a frosted blur. Because the toolbar and the code panel are themselves blurred in that mode, and the code panel clips whatever overflows it, every settings panel is anchored to the window rather than to the control it belongs to — so it stays fully on screen and flips above the button when there is no room below. Small controls such as the ▲▼ steppers and the mini buttons take their own surface colour from the theme, kept deliberately distinct from the panel behind them so they stay readable in every scheme.

Themes deliberately touch *only* the interface. Canvas background, grid colour and every shape colour are your document, not chrome, so they never change with the theme — what you export looks the same whichever theme you work in. The theme is saved with the project.

### 3D mode & extrusion

Tick **3D** in the toolbar options and every new shape is drawn as a stack of offset, darkening copies, so it reads as extruded. Any shape already on the canvas can be given the same treatment with the **3D** tick at the bottom of Properties — including text, which is how you get chunky extruded lettering.

It is deliberately dumb 3D: the same shape drawn several times, each copy nudged a little further along one direction and shaded darker. That means it needs no WEBGL, works on every shape type, and the generated p5 is a plain `for` loop with a `lerpColor()` — code you could have written yourself. Controls: **Depth** (how far back the stack runs), **Dir°** (which way), **Steps** (how many copies — more is smoother and slower), **Shade** (how much darker the far end is) and **In front** (stack toward the viewer instead of away).

The selection outline stays on the base shape, not the extrusion, so resizing and positioning behave exactly as they did before. This is unrelated to the [3D primitives](#3d-primitives-3) tool, which uses a real WEBGL canvas.

### Language

The **Lang** dropdown in the toolbar sets the interface language: English, العربية, Español, Français, Deutsch, Português, 日本語 or 简体中文, plus **Auto** (the default), which follows your device. Anything without a translation stays in English rather than showing a blank or a raw key, and abbreviations that are really symbols (W, H, BG, Op, rX) and p5 API words (RGB, DEG, box, sphere) are left alone on purpose so they still match the generated code. Tooltips and this guide are English only.

**Arabic** switches the whole interface to right-to-left: the toolbar reads from the right, the panel column moves to the other side and every label, heading and menu mirrors with it. Four things stay left-to-right inside it, because they read wrong reversed — the generated p5 code, the tooltips (which are English), the numeric fields, and the sliders, so dragging one still moves the value the way the numbers run. The canvas and everything on it are untouched: what you draw and what you export are identical in any language.

When the language is not English, a **Code lang** cycler appears above the code panel with three states. **Off** leaves the sketch entirely in English. **Comments only** translates the comments this editor writes. **Everything** also renames the variables the editor invents, such as the DOM element handles. p5.js function names are never translated in any state — there is no localised p5, so `rect()` is always `rect()` — and a name with no translation keeps its English form rather than coming out half-renamed.

### Code output modes

**Output** in the code panel header switches between two shapes of output:

- **Sketch** — the normal full p5 sketch with `setup()`, `draw()`, `background()` and the rest.
- **Array** — no `setup()`, no `draw()`, no `background()` and no `noLoop()`. You get the mode calls (`angleMode()`, and `colorMode()` when it is not RGB) followed by one big `const SHAPES = [ … ]` array holding every shape as plain data — type, geometry, fill, stroke, weight, alpha, rotation. Drop it into a sketch you already have and loop over it yourself. Placement, noLoop and Hide defaults are greyed out in this mode because they have nothing to act on.

**push/pop** controls the wrapping around each shape: *Auto* emits `push()`/`pop()` only when a shape needs it (rotation, opacity, gradient or dash), *Always* wraps every shape so nothing can leak state, and *Never* omits it entirely for the shortest possible code.

**textWidth()**: tick *use textWidth()* on a text shape and its code lays the text out with `textAlign(LEFT, …)` plus `text(str, x - textWidth(str) / 2, y)` instead of letting `textAlign` do the centring — handy when you want the measurement available in your own sketch. Multi-line text becomes a `lines[]` array with a `for` loop. The **TW** readout in Properties always shows the measured width of the widest line — the advance width, which p5 1.x returns from `textWidth()` and p5 2.x from `fontWidth()`. For 2.x the generated code uses `fontWidth()` for that reason.

**p5 version** (*1.x* / *2.x* in the code panel header) picks which p5 the sketch is written for. Only a handful of the things this editor emits behave differently between the two, so most sketches come out identical either way — and when that is the case the switch dims itself and its tooltip says so, rather than looking like it is doing something it is not. Each one below was measured against the real p5 1.11 and 2.4 builds:

- `bezierVertex()` — 1.x takes a whole cubic segment in one six-argument call, 2.x takes one point per call (order 3 is its default, so no `bezierOrder()` is needed). This is the one that bites: a 1.x-shaped call *throws* on p5 2.x and nothing is drawn at all, and the p5.js web editor has run 2.x by default since July 2026. Anything with a curve in it — Pen, Freehand, Shape Builder results — goes through this call.
- `colorMode(LAB)` — LAB is a 2.x colour space. Pick 1.x with LAB selected and the colours are written as ordinary RGB instead, with a comment saying why, because in 1.x the constant is undefined and the call would quietly do nothing while the L/a/b numbers were read as RGB. LAB uses the D50 white point, as CSS and p5 2.x do, and the sketch gets one decimal place so colours near the edge of the gamut land where they should.
- `textWidth()` — on 1.x it is the advance width, the same width `textAlign(CENTER)` uses. On 2.x it became the tight ink box (31.9 against 37.8 for “Hi” at 40px, and it drops surrounding spaces), and the advance width is `fontWidth()`. So centred or right-aligned text with *use textWidth()* ticked is written with `fontWidth()` for 2.x.
- **Line spacing** — until a sketch calls `textLeading()`, `textSize()` sets it to 1.25 × the size on 1.x and 1.275 × on 2.x. The editor spaces lines at 1.275, so multi-line text for 1.x gets an explicit `textLeading()`.
- **Vertically centred text** — 2.x does not use the canvas’s own middle baseline; it centres on the font’s cap area, which sits about a pixel lower for sans-serif and several for a serif face. Nothing in the code changes, but the canvas previews the version you pick, so what you place is where that version draws it.

Everything else — every shape call, the WEBGL primitives, the DOM elements, the gradients, `angleMode`, `push`/`pop` — runs unchanged on both, so none of it is branched on the version.

**Vars** opens a small panel of tick boxes for the declaration keywords the generated code is allowed to use: `let`, `const` and `var`. Tick more than one and each binding takes the best fit — `const` for anything the sketch never reassigns, `let` for a `for` loop counter, which is the default. Tick only `let` and everything is `let`; tick only `const` and the counter still comes out `let`, because `const i` in a counting loop is not valid JavaScript. The last ticked box springs back rather than leaving the sketch with no keyword at all. The `SHAPES` array in Array mode follows the same setting. Generated names are also unique per sketch, so two gradients, two long brush strokes or two wrapped text blocks come out as `g`/`g2`, `bp`/`bp2` and `lines`/`lines2` — declaring the same name twice in one `draw()` is a syntax error, not a shadow, because `push()`/`pop()` is not a JavaScript block.

### Advanced Tips

- **Add Shape dialog:** Double-click canvas, Shift+click shape tool, or hold shape hotkey 3 sec to open. Existing shapes dim to 50% and the preview appears at 50% of its final opacity so you can see placement. Opacity slider sets the final shape opacity and the canvas preview follows it. The Rotate slider (with a number box you can double-click to reset) spins the shape before you add it. Click outside: double-click=cancel, triple-click=confirm. Translucent panel; inline color picker always renders on top; drag shape in mini preview to reposition.
- **Click-switch:** When on (default), single-clicking any object instantly switches selection. When off, first click deselects, second click selects — useful to avoid accidental switches while drawing.
- **Move toggle:** Enables clicking existing objects with draw tools to select and drag them instead of creating new shapes. Empty canvas still draws normally.
- **Drawing on top of something:** every drawing tool starts a new shape wherever you press, including directly over existing artwork — rectangles, arrows, 3D primitives, the DOM controls, the brush and the pixel tool alike. To reach the object underneath instead, hold <kbd>Ctrl</kbd> as you press, or turn on the **Move** toggle to make that the default.
- **Anchored drawing:** While dragging out a new shape the mouse-down point is locked as a corner. Only the edges you are pushing out snap, exactly like a resize handle, and the shape under construction is excluded from its own snap targets — so circles, squares, triangles, stars and arcs stay pinned to the point you started them from.
- 
- **Snapping tolerance:** the *Tol* box beside the Snap tick is how close, in **screen** pixels, a shape has to come to a line before it takes it — Illustrator’s Smart Guides call the same setting Snapping Tolerance, and 6 is the default here too. Measuring it on screen rather than in canvas units is what keeps it feeling the same at 25% and at 400%: a tolerance in document units is grabby when you zoom in and unreachable when you zoom out. Every other distance in the engine moves with it, so the order things prefer to snap to never changes — artwork edges, centres and anchors first, then your own guides, then equal spacing, then the grid, then the 45° construction lines.
- 
- **What can be snapped to, and when:** dragging a whole object matches its *box* to other boxes — edges, centres, your guides and the artboard. Individual *anchor points* are targets only when you are dragging an anchor yourself, because an object sliding onto a bezier handle belonging to something else is a stop with nothing on screen to explain it. Grid *cell centres* are offered only to the moving object’s own centre, for centring it in a square; no gridline is drawn through a cell centre, so matching an edge to one was a stop with no line at all.
- **What the snap line means:** when something takes a line, the dashed guide is labelled with what it matched — *edge*, *centre*, *point*, *stroke*, *guide*, *grid*, *artboard* or *artboard centre* — beside the cursor. A bare dashed line tells you something lined up but not whether that was the thing you meant, which is the difference between placed and merely close. Equal-gap matches keep their pink bars with the measurement written in, and a ruler guide dragged onto something shows the same line and tag that an object would.
- **45° guides:** Alongside the vertical and horizontal guides, a cyan diagonal appears when a moving object lines up at 45° with another object's centre, the canvas centre, or a canvas corner. Hold <kbd>Shift</kbd> with Line, Line Pen, or Pen to lock the segment to 45° increments and see the same guide.
- **Grid:** laid out the way Illustrator's Guides & Grid preferences do. The two switches you reach for constantly — **Grid** (show it) and **Snap** (snap to it) — stay in the toolbar; everything else lives behind **Grid…**, which opens a panel rather than spreading ten controls across the bar. In it, *Size* sets the spacing of the main gridlines and *Sub* splits each cell into that many lighter divisions, which are also snap targets. *Style* chooses **Lines** or **Dots** — dots mark every intersection, subdivisions included, with the major ones larger. Every grid number keeps its **▲▼** steppers: click to step, hold to repeat, and hold <kbd>Shift</kbd> to move ten at a time. **Behind artboard too** decides whether the grid also runs across the workspace behind the artboard, or stops at the artboard edge; **Snap** in the bar is snapping to the grid, which is a separate switch from showing it — hide the grid to see the artwork and things still land on it, exactly as View > Snap to Grid and View > Show Grid are separate in Illustrator. It starts **off**, also as in Illustrator: running grid snapping and object snapping at once makes most of the canvas magnetic, and half those pulls are to lines you are not looking at. Turned on, it is a **firm** snap, the way Adobe describes it — “everywhere you click or place a point, it automatically snaps to the grid”: the corners of a shape you draw, every Pen, Line Pen and Line point, the edge you drag when resizing, and a shape you move all land on the nearest gridline (or subdivision), however far from it you let go. Moving steps a shape from line to line. Artwork, your ruler guides and equal spacing still get the first say when one of them is within the snapping tolerance, and the grid takes everything else. Copies made with Paste and Duplicate step by one grid space, so they stay on the grid too. **4px snap at 400+** (in the Grid panel, ticked by default) is for coarse grids, where a firm snap means big jumps: with it ticked, a grid of *Size* 400 or more goes back to the old pull — a gridline only takes a point within 4 screen pixels of it, as before — while anything under 400 keeps the firm snap. Untick it and the firm snap applies at every size. *Size* goes up to 1000. The grid runs across the **whole workspace**, not just the artboard, so zooming and panning move the artwork over a fixed lattice rather than shrinking the grid into a corner; the lines continue on exactly the same spacing outside the artboard, in a tone taken from the workspace background so they stay visible there. The lattice is anchored to the **top-left corner of the artboard** — Illustrator draws its grid from the ruler origin, and the default artboard ruler origin is that same corner — so a line inside the artboard and its continuation outside are one line; **Dots** is used out there too rather than quietly reverting to lines. Gridlines are hairlines: one screen pixel wide and pixel-aligned at every zoom, so they stay crisp instead of thickening as you zoom in, and the lines on all four edges of the artboard are drawn in full rather than half-clipped. Zoomed far enough out the subdivisions drop away and then the majors, rather than closing up into a grey wash. A canvas that is not a whole number of cells across simply ends on a partial cell, as it does in Illustrator, rather than being given an extra line on its far edge that does not belong to the lattice. *Opacity* sets darkness, and the grid can be drawn above or below the artwork with the **Grid▼** button at the foot of the panel.
- **Visual CMYK:** the CMYK checkbox next to the code colour mode switches every colour readout in the interface to C/M/Y/K, including a fourth sidebar slider. It is display only — p5 has no CMYK mode, so the generated code keeps using the RGB/HSL/HSB/LAB mode selected beside it.
- **Aspect presets:** 4:3, 16:10, 16:9 and φ buttons in Properties set height from width for rectangles, ellipses, arcs, polygons, stars, triangles, quads, paths and brush strokes.
- **Snap:** With Snap on, a moving, resizing or newly drawn object lines up with what is around it. The two axes are decided separately, so an object can lock horizontally to one neighbour and vertically to another. Each axis works down a fixed order of preference: *artwork first* — object edges, object centres, ruler guides and the canvas bounds — then *equal spacing*, then the *grid*, and finally the 45° construction lines only if neither axis has been claimed. A real edge always beats a grid line that happens to lie a hair closer.
- **Snap distance:** the tolerance is about six *screen* pixels, not six canvas pixels, so it feels the same whether you are at 25% or 400%. Once an axis has locked onto a line it holds on to it slightly longer than it took to catch, so a slow drag settles on one alignment instead of flickering between two that are almost equally near. Snapping only ever uses artwork: the selection outline and its padding are interface, never a target, and a thick stroke lines up outer edge to outer edge rather than ink against path.
- **Spacing & margin snap:** While moving an object, it also snaps so the gap it leaves matches a gap that already exists between other objects in the same row or column, or so it sits centred between two neighbours with equal gaps on both sides. The canvas borders count as neighbours, so an object also snaps to equal margins from the canvas edge (which centres it). Pink measurement bars label the matched gap in pixels. Turn it off with the Snap checkbox.
- **Multi-select:** Drag on empty canvas with Select to rubber-band; Shift/Ctrl+click to add or remove one object; Shift/Ctrl+click in the Layers list works too. Dragging moves the whole group and Delete removes all of it. The primary (last-picked) object keeps the resize/rotate handles.
- **Two-click tool switch:** Clicking the same object twice within 5 seconds switches to that object's tool, unless you are on Select or Pan. Handy for matching an existing shape without hunting the toolbar.
- **Outline pad / Per-type:** Pad controls the gap between a shape and its selection outline. Enable Per-type to store a separate pad per shape type — select a shape and adjust its pad individually.
- **Clip to canvas:** Toggle in toolbar. When off (default), shapes outside canvas are visible. When on, shapes are clipped to canvas bounds in the generated code.
- **Gradients:** Enable Grad in properties for fill; add stops, set angle/radius. Swatches can link shapes to shared colors.
- **Layer folders:** Create folders to group layers. Drag layers into folders. Lock/hide per layer.
- **Code options:** noLoop for static sketches; Hide defaults omits redundant fill, stroke and text settings; Comments adds explanatory notes; **p5** picks 1.x or 2.x and dims itself when the sketch is the same on both; **Vars** picks which of let/const/var the code declares things with. See [Code output modes](#code-output-modes).
- **Proportional resize:** Prop option makes resize preserve aspect ratio by default. Shift during drag toggles.
- **Pad-0 box:** the *Box0* option draws a hairline grey rectangle flush against a shape's real bounds whenever it is hovered, selected or being modified. The normal outline sits at the Pad distance, so this is the one that shows true extents.
- **Grid line-up:** with a draw tool armed and Snap to grid on, a small purple cross marks the grid intersection your next click will land on, so the cursor and the grid agree before you commit. It shows with the grid hidden too, when there is nothing else on screen to say where the click will go.
- **Steppers:** the ▲▼ arrows next to the canvas size, the text fields and every Add Shape number box share one style and one behaviour — click to step by the field's own increment, hold <kbd>Shift</kbd> to step by ten.
- **Tooltips:** hovering anything with a tooltip shows it after a short, consistent delay instead of waiting on the browser's slow native `title` popup, and toolbar tooltips appear instantly with no fade-in.
- **Mac keys:** on macOS every shortcut in tooltips and this guide is relabelled ⌘ / ⌥ / ⇧. Both Ctrl and Cmd have always worked; only the labels change.
- **Shape Builder:** drag across shapes to combine them, Alt or right-drag to subtract, or use the Unite / Minus / Intersect / Exclude / Merge buttons that appear in Properties with 2+ shapes selected. Results are bezier paths in one undo step.
- **Isolation mode:** double-click a shape with Select (or press Isolate in Properties) to dim and disable everything else. <kbd>Esc</kbd> leaves.
- **3D and DOM:** 3D primitives switch the sketch to a WEBGL canvas; DOM elements are created in `setup()` with `createInput()`/`createElement()`/`createButton()`. Both are drawn as proxies in the editor.
- **Selection persistence:** Selected shape and template image are saved with the project; restored on load, export, and return.
- **Resize anchoring:** the handle opposite the one you grab stays pinned, so the shape does not drift while you resize. <kbd>Alt</kbd> (or Ctrl) scales from the centre instead. Side handles change one axis only — Prop applies to corners, and Shift is what makes a side drag proportional.
- **Grab offset:** handles and anchor points move by the same delta as the mouse instead of jumping under the cursor the instant you press, so a slightly-off grab does not nudge the shape.
- **Tiny shapes:** on a shape small enough that all its handles overlap, clicking inside it picks the centre dot (which moves it) and clicking at or outside an edge picks the corner or side handle, rather than whichever happened to be a pixel closer.
- **Centre dot everywhere:** the centre dot can be grabbed to move a shape with the Brush, Freehand, Pixel and Line tools too, not only the drawing tools that already allowed it.
- **Arrow tip:** the Arrow tool puts the tip under the cursor and snaps the angle to the Snap° increment; hold Shift for a free angle. Arrows are selected by their actual outline, not their bounding box.
- **3D mode:** the 3D option arms fake extrusion on everything you draw next, and any shape (text included) can be extruded from the 3D tick in Properties. It exports as a readable `for` loop, no WEBGL needed.
- **Tumble:** a WEBGL primitive can be spun by hand — press Tumble in 3D in Properties, then drag anywhere on the canvas.
- **Random colour:** the 🎲 in the colour picker gives a usable vivid colour; Shift+click for raw random RGB, Alt+click to keep the hue and reroll only saturation and value.
- **Language:** the interface follows your device by default and falls back to English string by string. In a non-English interface, the Code lang cycler above the code panel translates the generated comments, and optionally the variable names this editor invents — never p5 function names.
- **Output fidelity:** the generated sketch is checked against the editor canvas pixel by pixel. A fill or stroke call is skipped only when the sketch has already set that exact value, so a white shape after a red one keeps its white, and closed bezier paths emit the curve that closes them rather than a straight line.

### About

**Shape Designer → p5.js** is a single self-contained HTML file: no build step, no dependencies, no server. Draw on the canvas and it writes the p5.js sketch that reproduces it, live.

Developed by Eabusham2 using: **Claude Opus 5.5**, Claude Opus 5, Claude Opus 4.6, Claude Sonnet 4.6, Cursor Composer 1.5, ChatGPT Codex, and Google Gemini Pro 3.1 High. GitHub repo: [visual-p5js-editor-canvas2code](https://github.com/Eabusham2/visual-p5js-editor-canvas2code). Profile: [Eabusham2](https://github.com/Eabusham2).

## Search keywords (ignore)

`p5js`, `creative-coding`, `visual-editor`, `canvas-to-code`, `drawing-app`, `shape-designer`,
`code-generation`, `javascript`, `html5-canvas`, `single-file`, `browser-based`, `no-build-step`,
`offline-editor`, `vector-drawing`, `bezier-curves`, `freehand-drawing`, `pen-tool`, `shape-builder`,
`pathfinder`, `pixel-art`, `color-picker`, `gradients`, `layers`, `layer-groups`,
`grid-snapping`, `rulers`, `guides`, `png-export`, `json-projects`, `sketch-export`,
`dom-elements`, `webgl`, `3d-primitives`, `typography`, `undo-redo`, `geometric-shapes`
