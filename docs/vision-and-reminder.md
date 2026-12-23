# Computer Vision, Reminder Engine & Gamification Spec (v2.0)

## 1. On-Device Computer Vision Pipeline (`packages/vision`)

All video processing runs strictly in-browser / WebView via `@mediapipe/tasks-vision` (`FaceLandmarker`). Raw frames are discarded immediately after landmark extraction.

### 1.1. Key Landmark Indices
- **Left Eye Inner / Outer**: `133`, `33`
- **Right Eye Inner / Outer**: `362`, `263`
- **Forehead (Glabella)**: `10`
- **Chin**: `152`
- **Nose Tip**: `1`
- **Eyelid Aperture**: Upper/lower eyelid landmark pairs for EAR.

### 1.2. Mathematical Formulations
1. **Facial Scale Factor ($S$) & Distance ($\text{EstCm}$)**:
   $$S = 0.4 \cdot d(\text{LeftEyeInner}, \text{RightEyeInner}) + 0.3 \cdot d(\text{LeftEyeOuter}, \text{RightEyeOuter}) + 0.3 \cdot d(\text{Chin}, \text{Forehead})$$
   $$R = \frac{S}{\text{BaselineScale}}, \quad \text{EstCm} = \frac{60}{R}$$
   - Trigger `TOO_CLOSE` when $R > 1.25$ ($\text{EstCm} < 48\text{ cm}$).

2. **3D Posture Angles & Slouch Drift**:
   - **Roll**: $\theta_{\text{roll}} = \text{atan2}(y_{\text{rightEye}} - y_{\text{leftEye}}, x_{\text{rightEye}} - x_{\text{leftEye}}) \times \frac{180}{\pi}$
   - **Pitch**: $\theta_{\text{pitch}} = \text{atan2}(z_{\text{chin}} - z_{\text{forehead}}, y_{\text{chin}} - y_{\text{forehead}}) \times \frac{180}{\pi}$
   - **Slouch Drift**: $\Delta Y = \text{CenterY} - \text{BaselineY}$ ($\Delta Y > 0.05 \implies$ slumping).
   - **Posture Score**: $\text{Score} = \max(0, 100 - (\text{PitchPenalty} + \text{RollPenalty} + \text{YawPenalty} + \text{SlouchPenalty}))$.

3. **ErgoBlink Eye Aspect Ratio (EAR)**:
   $$\text{EAR} = \frac{||\text{EyelidTop} - \text{EyelidBottom}||}{||\text{EyeOuter} - \text{EyeInner}||}$$
   - Closed eye: $\text{EAR} < 0.22$ for $\ge 2$ consecutive frames.
   - **Blinks Per Minute (BPM)**: 60s sliding window (healthy: 15–20 BPM; strain penalty if $< 10$ BPM).
   - **Prolonged Stare**: $\text{SecondsSinceLastBlink} \ge 7\text{s} \implies$ emit micro-blink prompt.

4. **Temporal Smoothing & Hysteresis**:
   - Exponential Moving Average: $\bar{x}_t = 0.25 x_t + 0.75 \bar{x}_{t-1}$.
   - State transition: $\text{SAFE} \xrightarrow{\ge 5\text{s Too Close}} \text{TOO\_CLOSE} \xrightarrow{\text{Back Up}} \text{RECOVERING} \xrightarrow{1.5\text{s}} \text{SAFE}$.

### 1.3. Synthetic Test Harness
`SyntheticVisionHarness` provides deterministic landmark generators (`createUprightLandmarks`, `createSlouchedLandmarks`, `createTooCloseLandmarks`, `createHeadTiltedLandmarks`, `createBlinkingLandmarks`, `createProlongedStareLandmarks`) so `vitest` runs 100% of CV tests in CI without a physical webcam.

---

## 2. Rust Reminder Engine & Resource Governor (`crates/reminder`)

Implemented in pure Rust (`crates/reminder`) so `apps/desktop` runs timers reliably in the background even when the WebView is minimized to tray.

### 2.1. State Machines
- **20-20-20 BreakTimer**: Counts active screen time (pauses when OS idle $> 3$ min). At 20 minutes, prompts a 20-second break looking 20 feet (6m) away. Logs `BREAK_TAKEN` or `BREAK_SKIPPED`.
- **HydrationTimer**: Configurable interval (default 45 min) to log water intake (`hydration_ml`).
- **NotificationPolicy**:
  - **Fullscreen Suppression**: Queries OS foreground window state via Tauri; suppresses popups during games/presentations/movies.
  - **Quiet Hours**: Configurable `start_hhmm` – `end_hhmm`.
  - **Anti-Fatigue Backoff**: If 3 consecutive alerts are dismissed/ignored within 5 minutes, applies an exponential cooldown (15 min) to prevent notification fatigue.

### 2.2. Resource Governor
| Condition | Mode | Target FPS |
| :--- | :--- | :--- |
| AC Power & Active | `BALANCED` | 5 FPS |
| User-selected High Accuracy | `PERFORMANCE` | 8 FPS |
| Battery Power or CPU $> 65\%$ | `POWER_SAVER` | 2 FPS |
| User Idle ($> 3$ min) or No Camera | `IDLE` | 0 FPS (Suspended) |

---

## 3. Player-Centered Gamification (EXE101 Slide Alignment)

Designed per **Player-Centered Design** (avoiding intrusive or pay-to-win mechanics; keeping work flow uninterrupted):
- **Daily Wellness Score (0–100)**: Weighted daily average of Posture Score (50%), Break Compliance (30%), and Blink Health (20%).
- **XP & Streaks**:
  - `+10 XP` per completed 20-20-20 break, `+5 XP` per hydration log, `+25 XP` daily bonus for `avg_posture_score >= 80`.
  - **Streak**: Increments when `active_minutes >= 30` and `breaks_taken >= 1` on consecutive days.
- **Badges**: `FIRST_CALIBRATION`, `STREAK_7`, `STREAK_30`, `EAGLE_EYE` (avg BPM $\ge 15$ for 5 days), `HYDRATION_HERO`, `SPINE_GUARDIAN`.
