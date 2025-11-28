import cv2
import mediapipe as mp
import numpy as np
import math

class AIEvaluator:
    def __init__(self):
        self.mp_face_mesh = mp.solutions.face_mesh
        self.face_mesh = self.mp_face_mesh.FaceMesh(
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
            refine_landmarks=True
        )
        self.mp_pose = mp.solutions.pose
        self.pose = self.mp_pose.Pose(
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )

    def calculate_metrics(self, image_np):
        h, w, _ = image_np.shape
        rgb_image = cv2.cvtColor(image_np, cv2.COLOR_BGR2RGB)
        
        face_results = self.face_mesh.process(rgb_image)
        pose_results = self.pose.process(rgb_image)

        metrics = {
            "eyeContact": 0,
            "confidence": 0,
            "smilingFrequency": 0,
            "nervousness": 0,
            "facialExpressiveness": 0,
            "gestureUse": 0,
            "face_detected": False, # Data tambahan untuk kotak wajah
            "face_coords": {"x": 0, "y": 0, "w": 0, "h": 0}
        }

        if face_results.multi_face_landmarks:
            landmarks = face_results.multi_face_landmarks[0].landmark
            metrics["face_detected"] = True
            
            # --- Hitung Kotak Wajah (Bounding Box) ---
            x_coords = [l.x for l in landmarks]
            y_coords = [l.y for l in landmarks]
            metrics["face_coords"] = {
                "x": min(x_coords),
                "y": min(y_coords),
                "w": max(x_coords) - min(x_coords),
                "h": max(y_coords) - min(y_coords)
            }

            # --- Logic Metrik (Sama seperti sebelumnya) ---
            nose_tip = landmarks[1]
            left_cheek = landmarks[234]
            right_cheek = landmarks[454]
            face_center = (left_cheek.x + right_cheek.x) / 2
            deviation = abs(nose_tip.x - face_center)
            metrics["eyeContact"] = max(0, min(100, int(100 - (deviation * 500))))

            upper_lip = landmarks[13]
            lower_lip = landmarks[14]
            left_mouth = landmarks[61]
            right_mouth = landmarks[291]
            mouth_width = math.hypot(left_mouth.x - right_mouth.x, left_mouth.y - right_mouth.y)
            mouth_height = math.hypot(upper_lip.x - lower_lip.x, upper_lip.y - lower_lip.y)
            if mouth_height > 0:
                ratio = mouth_width / mouth_height
                metrics["smilingFrequency"] = max(0, min(100, int(ratio * 15))) 
            
            brow_dist = abs(landmarks[105].y - landmarks[334].y)
            metrics["facialExpressiveness"] = max(0, min(100, int(brow_dist * 1000)))

        if pose_results.pose_landmarks:
            pl = pose_results.pose_landmarks.landmark
            left_wrist = pl[self.mp_pose.PoseLandmark.LEFT_WRIST]
            right_wrist = pl[self.mp_pose.PoseLandmark.RIGHT_WRIST]
            hands_visible = (left_wrist.visibility > 0.5) or (right_wrist.visibility > 0.5)
            metrics["gestureUse"] = 80 if hands_visible else 20

        metrics["confidence"] = int((metrics["eyeContact"] + metrics["gestureUse"]) / 2)
        metrics["nervousness"] = max(0, 100 - metrics["confidence"])

        return metrics