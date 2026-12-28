[![License: GPL v3.0](https://img.shields.io/badge/license-GPL%20v3.0-green.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Doors: 9.5](https://img.shields.io/badge/Doors-9.5-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

# DOORS-DXL-Scripts

A collection of useful DOORS DXL scripts that are independent of any specific project.

![User Tab](images/User_tab.png)

## How to install

- Download all files inside of this repo.
- Copy all files into your Doors installation folder ```C:\Program Files (x86)\IBM\Rational\DOORS\9.5\lib\dxl\addins\user```

Every script appears in the **User** menu of a module window. `user.idx` gives each one a readable label, sets the order and the separators of the menu, and assigns the shortcuts. A script can also be run from the DXL editor (**Tools → Edit DXL...**): load the file and run it.

## Overview

| Script | File | User menu label | Shortcut |
| --- | --- | --- | :---: |
| [Copy Baseline Number](#copy-baseline-number-ctrl--1) | `CopyBaselineNumber.dxl` | Copy last baseline number | Ctrl + 1 |
| [Copy Module Path](#copy-module-path-ctrl--2) | `CopyModulePath.dxl` | Copy module path | Ctrl + 2 |
| [Copy Object ID](#copy-object-id-ctrl--3) | `CopyObjectID.dxl` | Copy ID of selected objects | Ctrl + 3 |
| [Enhanced Baseline Comparison](#enhanced-baseline-comparison-ctrl--4) | `CompareBaselines.dxl` | Compare two baselines | Ctrl + 4 |
| [Get HLRs](#get-hlrs-ctrl--5) | `GetHLRs.dxl` | Copy HLR IDs of selected LLR objects | Ctrl + 5 |
| [Changes Since Baseline](#changes-since-baseline) | `ChangesSinceBaseline.dxl` | Show changes since last baseline | |
| [Print Baselines and CRs](#print-baselines-and-crs) | `PrintBaselineAndCRs.dxl` | List baselines with CR numbers | |
| [Requirement Quality Check](#requirement-quality-check) | `RequirementQualityCheck.dxl` | Check requirement wording | |
| [Filter Magic Numbers](#filter-magic-numbers) | `FilterMagicNumbers.dxl` | Find magic numbers in requirements | |
| [Check Safety Related Tag](#check-safety-related-tag) | `CheckSafetyRelatedTag.dxl` | Check safety tags against PIDS and ICD | |
| [Check Broken Links](#check-broken-links) | `CheckBrokenLinks.dxl` | Find broken links | |
| [Trace Coverage](#trace-coverage) | `TraceCoverage.dxl` | Find untraced requirements in folder | |
| [List Derived Requirements](#list-derived-requirements) | `ListDerivedReqs.dxl` | List derived requirements in folder | |
| [List Safety Requirements](#list-safety-requirements) | `ListSafetyReqs.dxl` | List safety requirements in folder | |
| [Module Stats](#module-stats) | `ModuleStats.dxl` | Show module outline with object counts | |
| [Export Trace Matrix](#export-trace-matrix) | `ExportTraceMatrix.dxl` | Export traceability matrix to CSV | |
| [Folder Stats](#folder-stats) | `FolderStats.dxl` | Export folder statistics to CSV | |
| [Export to JSON](#export-to-json) | `ExportToJSON.dxl` | Export module to JSON | |
| [Export All Modules into HTML](#export-all-modules-into-html) | `ExportAllModulesIntoHTML.dxl` | Export folder to HTML report and link map | |
| [Copy Links](#copy-links) | `CopyLinks.dxl` | Copy links to another object | |
| [Delete Outlinks on Deleted Objects](#delete-outlinks-on-deleted-objects) | `DeleteOutlinksOnDeletedObjects.dxl` | Delete out-links of and to deleted objects | |
| [Purge Deleted Objects](#purge-deleted-objects) | `PurgeDeletedObjects.dxl` | Purge deleted objects permanently | |

## Scripts

### Clipboard helpers

#### Copy Baseline Number (Ctrl + 1)

It copies the last baseline number ```Doors baseline X.X``` into the clipboard.

#### Copy Module Path (Ctrl + 2)

It copies the full path of the current module to the clipboard.

#### Copy Object ID (Ctrl + 3)

It copies the ID of the selected object(s) into the clipboard. If multiple objects are selected, they are separated by a newline.

#### Get HLRs (Ctrl + 5)

Select a range of LLR objects and run the script. It follows the outlinks of the selected objects to modules whose name contains `HLR_` and copies a comma-separated list to the clipboard: the IDs of the selected objects followed by the IDs of their linked HLRs. Linked HLR modules are opened read-only when needed.

### Baselines

#### Enhanced Baseline Comparison (Ctrl + 4)

This script shows baseline comparison windows similar to DOORS's windows with an extra button for Beyond Compare. It creates a .txt export of selected baselines in the background and then compares them with Beyond Compare. It's easier to see the difference with this method.

Beyond Compare 4 or 5 is expected at its default installation path (```C:\Program Files\Beyond Compare 4\BCompare.exe``` or ```C:\Program Files\Beyond Compare 5\BCompare.exe```).

![Baseline Comparison Tool](images/BaselineComparisonGUI.png)

#### Print Baselines and CRs

It prints every baseline of the current module with its CR number. The CR number is taken from the baseline suffix, or from the baseline annotation if the suffix is empty.

```
1.0: CR-123
1.1: CR-145
```

#### Changes Since Baseline

It compares the current version of the current module with its most recent baseline. The result is printed, copied to the clipboard, and the reported objects are filtered in the module window.

```
Changes of /Project/Folder/LLR_Module since baseline 1.2
NEW: LLR_245
CHANGED: LLR_101 (Object Text, Means of Verification)
CHANGED: LLR_118 (moved)
DELETED: LLR_87
2 new, 5 changed, 1 deleted, 0 restored, 0 purged
```

- **Compared:** the heading, the text and every object attribute that is neither a system nor a DXL attribute, as plain text. A change of only the formatting, or of a picture, is not detected.
- **Moved:** an object whose parent has changed. A change of the order below the same parent is not detected.
- **Deleted / Restored / Purged:** soft-deleted since the baseline, undeleted since the baseline, and removed permanently since the baseline.

The filter replaces the filter that was set in the module window. Turn filtering off to see all objects again.

### Export

#### Export All Modules into HTML

It exports every formal module in the current folder, its subfolders and sub-projects to a fancy-styled, useful HTML report. The report is written to ```%USERPROFILE%\Desktop\DoorsExport```, in a directory tree that mirrors the DOORS folders. A directory is only created when a module in it is exported.

- **View:** if a module has a view named `Export`, that view (and its columns) is used. Otherwise, the module's default view is used. Layout DXL columns are evaluated for every object, so a dedicated `Export` view without them makes the export much faster. A module that is open in a window keeps its current view.
- **Bullets:** bullets of lists in rich text are written as a Unicode bullet character (•), so no image file is needed next to the exported HTML.
- **Pictures:** pictures larger than 600×400 px are shown smaller in the table, keeping their proportions. Clicking one shows it enlarged on the same page; a click anywhere or the Esc key closes it. The limits are `IMAGE_MAX_WIDTH` and `IMAGE_MAX_HEIGHT` at the top of the script.
- **Progress:** when run interactively, a progress window shows the current module and has a **Cancel** button. After a cancel, the export stops within 100 objects, and the HTML file of the module being exported is left incomplete.
- **Errors:** problems (a folder that cannot be created, a picture that cannot be exported, ...) are printed to the DXL output as `ERROR:` lines instead of dialog boxes, so a batch run never waits for a click.
- **Continuing:** DOORS sometimes crashes in its Windows rich text control (`EXCEPTION_ACCESS_VIOLATION in module MSFTEDIT.DLL`), and a script cannot prevent that. Close DOORS, open it again and start the export again in the same folder: it continues after the last finished module, also after a cancel. This works for 24 hours (`RESUME_HOURS`); delete ```DoorsExport\ExportProgress.txt``` to start from the first module. An object at which DOORS crashes twice is exported as plain text, and so is a whole module after four crashes. The crashes are listed in ```DoorsExport\CrashedObjects.txt```; delete a line to forget it.
- **Skipped folders:** the folders in the `SKIP_FOLDERS` constant at the top of the script are not exported. It is empty by default, so every folder is exported.
- **Memory:** DOORS 9.5 is a 32-bit program and does not give all memory back when modules are closed. The export therefore stops between two modules when DOORS uses more than 2600 MB (`MEMORY_LIMIT_MB`) and prints `THE EXPORT IS NOT FINISHED`. Close DOORS, open it again and start the export again to continue. Linked modules stay open until the end of the export.

The following batch command can be used with **Task Scheduler** to periodically export modules.

```"C:\Program Files (x86)\IBM\Rational\DOORS\9.5\bin\doors.exe" -u "USERNAME" -P "PASSWORD" -p "PROJECT_NAME" -b "addins\user\ExportAllModulesIntoHTML.dxl" -W```

A large folder needs more than one run. This batch file starts the export again until it is finished, at most 20 times:

```bat
@echo off
for /L %%i in (1,1,20) do (
  "C:\Program Files (x86)\IBM\Rational\DOORS\9.5\bin\doors.exe" -u "USERNAME" -P "PASSWORD" -p "PROJECT_NAME" -b "addins\user\ExportAllModulesIntoHTML.dxl" -W
  if not exist "%USERPROFILE%\Desktop\DoorsExport\ExportProgress.txt" exit /b
)
```

##### Start page

HTML reports can be served using Python's simple HTTP server. Run ```python -m http.server 1111``` in the ```DoorsExport``` folder and open ```http://localhost:1111```. Other computers on the network can open it too, unless ```--bind 127.0.0.1``` is added.

The export writes the start page, ```index.html```: a tree of all exported modules with a search box and a link to the link map. It reads the folders from the server, so it does not work when it is opened from the disk. The names of the top folders are in ```projects.js```, which every export writes again. ```index.html``` is copied from the ```linkmap``` folder of this repo, and an older ```index.html``` in the export folder is replaced.

##### Link map

The same export writes ```LinkMap.html``` next to the report: an interactive 3D map of all objects and links, made for impact analysis. Open it in a browser with WebGL 2 (a current Edge, Chrome or Firefox). It works from the disk and over HTTP.

- **Impact:** the selected object is in the middle, everything that affects it is above it and everything that it affects is below it, one ring per link. Select a top requirement to see what it affects down to the lowest level, or a low-level one to see what affects it from above.
- **Pyramid:** one floor per level, one strip per module.
- **Folders:** the folder hierarchy of DOORS as nested circles.
- **Modules:** one sphere per module, pulled together by the number of links between them.

The left panel lists the levels, which can be hidden, and the modules. Click an object, or a module on the map or in the list, to select it in any view. Links to the objects that affect the selection are orange, links to the objects that it affects are blue. The right panel counts the affected objects per module and lists them, and limits the analysis to one direction or to 1, 2 or 3 links. **Copy list** copies the whole list so that it can be pasted into Excel. **Open report** opens the object in the HTML report. ```LinkMap.html#HLR_12``` opens the map with that object selected.

- **Direction:** an out-link leads to the upper object, as in the other scripts. A change is followed from the upper object to the objects that link to it.
- **Levels:** the level of a module is found from its name with the `LINK_MAP_LEVELS` constant at the top of the script: PTS / Standards (`PTS`, `ARINC`, `DO-`, `ED-`, `WG-`), System, PIDS / ICD (also `IRD`, `SIRD`, `HIRD` and `HRD`), HLR, LLR, Code (`SCInd`, `FCInd`) and Test (`TEST`, `TST`, `ATP`, `VTP`, `HTP`, `LLTC`, `HLTC`). A module that matches no level is put on a level named `Other`.
- **Exported objects:** the requirements, and every other object that has a link. In a module without a `Req` attribute, every object that has a text counts as a requirement.
- **Untraced:** a requirement below the top level that is not derived (`Req` is not `D`) and has no out-link. The level `Other` is not checked.
- **Links to modules outside the folder** are listed in the panel but not followed, so export a folder that contains all levels.
- **Files:** the data is in the ```LinkMap``` folder next to the page, two files per module. Copy the page and this folder together. The viewer is copied from the ```linkmap``` folder of this repo, so install that folder too.
- **Opening screen:** an animation shows the loading progress for about 3 seconds. A click or any key skips it. It is not animated when the system asks for less motion.
- **Speed:** **Quality: auto** lowers the quality when the graphics card cannot keep up. **Animation** can be turned off.

Set `EXPORT_LINK_MAP` to `false` to export only the report.

#### Export to JSON

It exports the current module to a UTF-8 JSON file. A dialog asks for the destination file. Each object becomes one entry in a JSON array:

```json
{
  "Req ID": "MOD_123",
  "heading": "",
  "text": "The system shall ...",
  "level": 3,
  "Means Of Verification": "Test",
  "Safety Requirement": "False"
}
```

#### Folder Stats

It scans every formal module in the current folder, its subfolders and sub-projects, and writes one line per module to ```%USERPROFILE%\Desktop\DoorsExport\FolderStats.csv```. The totals are printed to the DXL output. It shows a progress window with a **Cancel** button and can also be run in batch mode.

| Column | Content |
| --- | --- |
| Module | Full path of the module |
| Last baseline | Number of the most recent baseline, empty if there is none |
| Objects | Objects that are not deleted (table and row header objects are not counted) |
| Requirements | Objects whose `Req` attribute is neither `N` nor empty |
| Derived | Requirements whose `Req` attribute is `D` |
| Safety | Objects whose `Safety Requirement` attribute is `True` or `Yes` |
| With out-link | Requirements that have at least one out-link |
| With in-link | Requirements that have at least one in-link |

The requirement columns are empty for a module without a `Req` attribute, and the safety column for a module without a `Safety Requirement` attribute.

#### Export Trace Matrix

It follows the out-links of every requirement in the current module, then the out-links of the linked objects, and so on (for example LLR → HLR → PIDS/ICD). Every chain is written as one line to ```%USERPROFILE%\Desktop\DoorsExport\TraceMatrix_<module name>.csv```. A requirement without any out-link is written as a line that has only level 0, so gaps are visible in the matrix.

| Level 0 ID | Level 0 text | Level 1 ID | Level 1 text | Level 2 ID | Level 2 text |
| --- | --- | --- | --- | --- | --- |
| LLR_101 | The software shall ... | HLR_12 | The system shall ... | PIDS_4 | The unit shall ... |
| LLR_101 | The software shall ... | HLR_15 | The system shall ... | | |
| LLR_102 | The software shall ... | | | | |

A requirement is an object whose `Req` attribute is neither `N` nor empty. If the module has no `Req` attribute, every object that has a text is exported. Linked modules are opened read-only and closed again at the end. `MAX_DEPTH` (4 levels above the current module) and `TEXT_MAX` (200 characters per text) are at the top of the script.

#### CSV files

Both CSV files are UTF-8 and use `;` as the field separator, which is what Excel expects when the list separator of Windows is `;` (Turkish, German, ...). Change `CSV_SEP` at the top of the script to `,` for an English Windows. If Excel shows wrong characters, import the file with **Data → From Text/CSV** and select UTF-8.

### Requirement checks

These scripts only read data and print their results to the DXL output window.

#### Trace Coverage

It scans every formal module in the current folder, its subfolders and sub-projects, and prints the requirements that are not traced. Modules without a `Req` attribute are skipped.

- `NO UPLINK`: a requirement that is not derived (`Req` is not `D`) and has no out-link.
- `NO DOWNLINK`: a requirement that has no in-link. This is expected in the modules of the lowest level.

```
/Project/Folder/HLR_Module
  NO UPLINK: HLR_12
  NO DOWNLINK: HLR_40
  120 requirements, uplink coverage 99%, downlink coverage 99%
```

A total for the folder is printed at the end. Any link counts: the script does not look at the module on the other end of the link.

#### Requirement Quality Check

It checks the text of every requirement in the current module, prints the findings and filters the requirements that have at least one finding:

- placeholders: `TBD`, `TBC`, `TBS`,
- weak words: `should`, `may`, `might`, `could`, `etc`, `and/or`, `as appropriate`, `if possible`, `approximately`, `adequate`, `user friendly`,
- no `shall`, or more than one `shall`,
- an empty `Means of Verification` attribute, if the module has this attribute.

Words are matched as whole words without regard to case. The word lists are at the top of the script. If the module has no `Req` attribute, every object that has a text is checked.

```
LLR_101: placeholder "tbd"
LLR_118: weak word "should"
LLR_118: no "shall"
LLR_130: 2 "shall"
```

#### Check Broken Links

It checks the out-links and in-links of every object, including the soft-deleted objects. What it checks depends on where it is run:

- **From a module window** (the **User** menu, or **Tools → Edit DXL...** of the module): only that module.
- **Without a current module** (**Tools → Edit DXL...** of the Database Explorer, or batch mode): every formal module in the current folder, its subfolders and sub-projects. It shows a progress window with a **Cancel** button and prints a total at the end.

It prints:

- links from or to a soft-deleted object of the checked module,
- out-links to a soft-deleted object, to an object that does not exist any more, or to a module that is deleted or cannot be opened,
- in-links from a soft-deleted object or from a deleted module.

```
Broken links of /Project/Folder/LLR_Module
LLR_12: out-link to deleted object HLR_3
LLR_40: deleted object has an out-link to /Project/Folder/HLR_Module #57
2 broken links in 340 links of 512 objects
```

Modules are opened read-only and closed again by the script, so the first run on a module with many links takes a while. In a folder, a broken link between two checked modules is printed under both of them. The links are only listed; [Delete Outlinks on Deleted Objects](#delete-outlinks-on-deleted-objects) can remove the out-links of the deleted objects and the out-links to deleted objects.

#### Check Safety Related Tag

It checks the `Safety Requirement` attribute of each requirement in the current module against its upper requirements. Objects whose `Req` attribute is `N` or empty are skipped. For every other object, it follows the outlinks to modules whose name contains `PIDS` or `ICD` and reads their `Safety Related` attribute. It reports:

- requirements marked as not safety but linked to a safety related PIDS/ICD object,
- requirements marked as safety but not linked to any safety related PIDS/ICD object,
- requirements without any PIDS/ICD link.

#### List Derived Requirements

It scans all formal modules in the current folder and its subfolders, and prints the ID of every object whose `Req` attribute is `D` (derived). Modules without a `Req` attribute are skipped.

#### List Safety Requirements

It scans all formal modules in the current folder and its subfolders, and prints the ID of every object whose `Safety Requirement` attribute is `True`. Modules without a `Safety Requirement` attribute are skipped.

#### Filter Magic Numbers

All numbers (except 0 and 1) not located inside of square brackets ```[]``` are assumed to be magic numbers. This script filters the objects that contain them.

#### Module Stats

It prints the heading structure of the current module: level 1 headings, and level 2 headings with the number of objects below them.

### Link and object maintenance

> **Warning:** These scripts modify module data. Create a baseline before running them.

#### Copy Links

![Copy Links Tool](images/Copy_links.png)

It copies the outlinks from the source object to the destination object. The folder containing the linked modules should be open.

#### Delete Outlinks on Deleted Objects

It opens the current module in edit mode and deletes:

- all out-links of the soft-deleted objects,
- the out-links of the other objects whose target is a soft-deleted object.

An object below a soft-deleted object counts as deleted too. The linked modules are opened read-only to check the targets and closed again. A link whose target cannot be checked (the module is deleted or cannot be opened, or the object does not exist any more) is kept and printed as `NOT CHECKED`.

In-links are not deleted, because they belong to the module they come from. To remove the links from another module to a deleted object of this module, run the script in that other module.

Every deleted link is printed, and only the objects whose links are deleted are shown at the end. The script does not save the module: save it to keep the change, or close it without saving to undo it.

#### Purge Deleted Objects

It finds the soft-deleted objects in the current module and everything below them, undeletes them, clears their heading, replaces their text with `deleted` and then deletes them permanently. Purged objects cannot be recovered with undelete.

Objects are purged from the deepest level upwards, so a deleted object with children is purged together with its children. An object that cannot be purged is printed as an `ERROR:` line and is soft-deleted again.

The line that opens the module in edit mode is commented out to prevent accidental runs. Open the module in exclusive edit mode yourself, or uncomment that line, before running the script; in any other mode it only shows a message. The script does not save the module: save it to make the purge permanent.

## Documentation

The [docs](docs) folder contains the DXL reference manual (`dxl_reference_manual.pdf`, `dxl.chm`) and a list of all DXL commands (`AllCommands.dxl`).

## License

This project is licensed under the terms of the  [GNU General Public License v3.0](https://choosealicense.com/licenses/gpl-3.0/)

Copyright © 2020 M. Serdar Karaman
