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
3. Select the demo patient and the right eye. Upload one of the two files
   under `model/demo_images` and click **Run CataNet Screening**.

| Demo image | Expected display | Model score (approx.) |
| --- | --- | ---: |
| `74_right.jpg` | Below cataract threshold | 0.2394 |
| `560_right.jpg` | Cataract flagged | 0.9385 |

Repeat after clearing the first image. Successful submissions appear under
**Recent Screenings**. The dashboard keeps its records in memory for the
current session. The server uses the uploaded image for inference and
returns the result. Registration details stay in the browser.

## Validation result

The CataNet-Scratch model reached 90.21% accuracy, 95.65% sensitivity, and
89.63% specificity on 480 validation images at the selected cutoff of
0.6323250532150269. The test set remains locked. Treat the app as a local
academic demonstration and use the included public dataset examples.

## Development

Node.js is needed to change the frontend. Run `npm ci` and `npm run build`
to update the bundled site. For live editing, keep the Python server running
and run `npm run dev` in another terminal.

The model binary and its matching cutoff are in `model/`. The endpoint
`POST /api/screen` accepts a multipart field called `image` and returns
`prediction`, `score`, and `threshold`.
