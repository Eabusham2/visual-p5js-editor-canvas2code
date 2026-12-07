# Potential future

Ideas for later. **None of this is built yet.**

## Artboards

Today the editor has one canvas and one code output. The plan is to support several
artboards:

- **Add, remove and rename** artboards at any time, in every mode.
- **Default artboard size** for new artboards, plus a size that can be changed for
  each artboard separately.
- Every artboard has **its own code output**.

### Three ways to view them

**1. Split mode**
- The screen splits into one canvas per artboard, side by side. Each canvas has its
  own code output underneath, with the same buttons as today.
- Drag the line between two canvases to change their widths.
- With too many artboards to fit, scroll sideways to see them all.
- Each canvas has zoom buttons, including **Fit** and **100%**.

**2. Tab mode**
- Tabs switch which artboard fills the screen. Each one looks exactly like today's
  single-canvas editor.
- One mouse-position readout, which follows the artboard you are working in.

**3. Browser mode** (like Illustrator's artboards)
- All artboards sit next to each other on one canvas, with **one zoom** shared by
  all of them.
- Drag an artboard around by a handle along its top.
- Draw and edit directly in any artboard.
- **One code output** at the bottom of the screen, for whichever artboard is active.

### In every mode
- The sidebar and the mouse-position readout stay as they are.
- **Every existing feature keeps working, unchanged.** Nothing gets removed, even if
  it looks unnecessary.

## Questions to settle before building

- Can a shape be dragged from one artboard to another? Does copy and paste work
  between artboards?
- Is undo shared, or does each artboard have its own history?
- Do the layers panel, guides and grid belong to each artboard, or are they shared?
- What does Export PNG do with several artboards: the active one, each one as its
  own file, or all of them?
- Saved files today hold one canvas. Old saves must still open, as a single
  artboard.
- In browser mode, how are artboards laid out to begin with? Can they overlap?

## Original notes

> Add an artboard system where when making a new artboard splits the screen another
> canvases, and another code output that is split and has same buttons.
>
> make a mode so it splits screen into multiple as said previous but can drag the
> split line to resiz width. A tab mode to switch artboard in full screen. and a
> multi artboard browser mode like adobe illistrator with has 1 code output for the
> selected artboard and u can drag around artboard. U can zoom with button and set
> to fit or 100% in split mode too
>
> in browser mode i can edit in each one, drag artboars in browser from top,
>
> the sidbar and mouse position in canvas always stays.
>
> always able to add,remove, or rename artboard, and in splait mode i can drag to
> make bigger and if to many i can scrool to see all. in tab modeamouse pos one
> universal that tracs on the artboard ur in.
> tab is same as single(it shows single).
> zooming in browser is one zoom for all of them wich they sit next to eachother but
> u can move from the top drag, on the bottom of screen one code output for active
> artboard
>
> Add default dartboard canvas size and make them changeable each one
>
> make sure every old feature remains untouched and working 100%, dont remove
> anything if u think it does not needed, still keep it
