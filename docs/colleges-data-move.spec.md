# Move colleges.js out of the API functions (#83)

1. Issue: Vercel treats colleges.js as a function, but it's just data. So /api/college/data/colleges is a URL that crashes if anyone opens it. I need to move the file to a _data folder so Vercel skips it, and fix the paths that point to it.

2. Diagnostic Note:

a. What's wrong/needed: Vercel treats every file in korah-bot/api/ as a function, unless its name or folder starts with an underscore. colleges.js is just data, not a function, but Vercel still treats it like one. So /api/college/data/colleges exists and fails when called. The build still passes, so nobody noticed.

b. Root cause: colleges.js is in a folder that Vercel treats as functions. Folders that start with an underscore (like api/_lib) are skipped.

c. Scope:
- Move api/college/data/colleges.js to api/college/_data/colleges.js
- api/college/c.js: line 8 (import) and the comments on lines 3 and 5
- scripts/sync-scorecard.js: line 60 (where it saves the file) and the comment on line 3
- docs/Collegematch.spec.md: lines 14, 22, 154, 255, 256 also use the old path (I found these by searching the repo)
- README.md: no change needed. The Dec 12 README rewrite removed the sync-scorecard note.

d. When is it done?
- colleges.js is in api/college/_data/
- /api/college/data/colleges gives a 404 instead of crashing
- /api/college/c still works the same
- The sync script saves to the new folder
- Nothing in the repo uses the old path anymore

3. Spec

a. Move the file
- Use git mv so the file keeps its history
- Don't change what's inside the file

b. Fix the paths
- c.js: change "./data/colleges.js" to "./_data/colleges.js"
- sync-scorecard.js: change the save path to "api/college/_data/colleges.js" (the script already makes the folder if it's missing)
- docs/Collegematch.spec.md: change the old path to the new one

c. Rules
- Nothing changes for users. The College Match page works the same.
- Only paths and comments change, no logic.

d. Testing
- The College Match page still shows the college list
- /api/college/c still returns data
- /api/college/data/colleges gives a 404
- Search the repo for "college/data" to make sure nothing was missed