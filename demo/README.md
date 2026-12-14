# CataSaarthi AI screening demo

The React frontend calls a local Python server that runs the trained
ResNet18 model on CPU. A sigmoid converts the model's single cataract logit
to an uncalibrated screening score. The demo uses the full validation
cutoff of 0.23720669746398926, displayed as 0.237207.

## Run on Windows

1. Copy the trained `resnet18_checkpoint.pt` into `demo/model/`, beside
   `demo_validation_metrics.json`. The older Connected Demo ZIP has optional
   sample images in `model/demo_images/`.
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

The Connected Demo ZIP contains two optional right-eye samples from different
patients. Use them as individual inference checks and use a matched left/right
pair to present a patient screening.

| Demo image | Expected display | Model score (approx.) |
| --- | --- | ---: |
| `74_right.jpg` | Below cataract threshold | 0.0086 |
| `560_right.jpg` | Cataract flagged | 0.9705 |

Completed submissions appear under **Recent Screenings** with both results
in one row. The dashboard keeps its records in memory for the current
session. The server uses the uploaded images for inference. Registration
details stay in the browser.

## Validation result

ResNet18 reached 93.75% accuracy, 97.83% sensitivity, and 93.32% specificity
on 480 validation images at the selected cutoff. The test set remains locked.
Use public dataset examples for this local academic demo.

## Development

Node.js is needed to change the frontend. Run `npm ci` and `npm run build`
to update the bundled site. For live editing, keep the Python server running
and run `npm run dev` in another terminal.

`POST /api/screen/both` accepts the multipart fields `left_image` and
`right_image`. It returns `eyes.left` and `eyes.right`, each containing
`prediction`, `score`, and `threshold`, or an `error` if that image could
not be read or exceeds the size limit. Both file fields are required.
Each image can be up to 10 MB. `POST /api/screen` also accepts a single
multipart field called `image` for individual inference checks.
