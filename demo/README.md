# CataSaarthi AI screening demo

The React frontend calls a local Python server that runs the exported
CataNet-Scratch model on CPU. The cutoff comes from the training run’s
validation metrics. The score shown on screen is an uncalibrated model score.

## Run on Windows

1. From this directory, copy `model/catanet_inference.ts` from the existing
   CataSaarthi Connected Demo ZIP into `demo/model/`. Copy the ZIP's
   `model/demo_images/` folder there too if you want to use the sample images.
2. Build the frontend once from `demo/`.

   ```powershell
   npm ci
   npm run build
   ```

3. With 64-bit Python 3.13 installed, run `.\Start_Demo.cmd` from `demo/`.
   The first launch installs the Python dependencies.
4. Open [the local demo](http://127.0.0.1:8000) after the server starts. Keep the
   terminal open while using the demo. Press Ctrl+C to stop the server.

## Present a screening

1. Use a demo email and password to open the dashboard. The login is a
   frontend-only demo screen.
2. Choose **Add Patient**, enter fictional details, and register the demo
   patient. Return to the dashboard and choose **New Screening**.
3. Select the demo patient. Upload their left and right fundus images into
   the matching fields and click **Run Screening** once.
4. Review each eye's score and screening result. If exactly one eye is
   flagged, the screen shows a follow-up message for the fellow eye.
   If an image needs a retake, replace it in that eye's field and run
   screening again. The other image stays selected.

The two files in `model/demo_images` are right-eye examples from different
patients. Use them as individual inference checks and use a matched left/right
pair to present a patient screening.

| Demo image | Expected display | Model score (approx.) |
| --- | --- | ---: |
| `74_right.jpg` | Below cataract threshold | 0.2394 |
| `560_right.jpg` | Cataract flagged | 0.9385 |

Completed submissions appear under **Recent Screenings** with both results
in one row. The dashboard keeps its records in memory for the current
session. The server uses the uploaded images for inference. Registration
details stay in the browser.

## Validation result

The CataNet-Scratch model reached 90.21% accuracy, 95.65% sensitivity, and
89.63% specificity on 480 validation images at the selected cutoff of
0.6323250532150269. The test set remains locked. Treat the app as a local
academic demonstration and use the included public dataset examples.

## Development

Node.js is needed to change the frontend. Run `npm ci` and `npm run build`
to update the bundled site. For live editing, keep the Python server running
and run `npm run dev` in another terminal.

Place the existing model binary in `model/` beside its cutoff file.
`POST /api/screen/both` accepts the multipart fields `left_image` and
`right_image`. It returns `eyes.left` and `eyes.right`, each containing
`prediction`, `score`, and `threshold`, or an `error` if that image could
not be read or exceeds the size limit. Both file fields are required.
Each image can be up to 10 MB. `POST /api/screen` also accepts a single
multipart field called `image` for individual inference checks.
