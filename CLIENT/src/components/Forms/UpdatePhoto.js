import { useEffect, useState } from "react";
import { Alert, Button } from "reactstrap";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../../firebase";
import API from "utils/API";
import Avatar from "components/Avatar";

// The Firebase Storage rules for Images/ refuse other file types, and will
// refuse files of 5 MB or more. Checking here gives a clear message instead.
const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"];
const MAX_SIZE_MB = 5;

const UpdatePhoto = ({ toggle, currentPicture, firstName, lastName, onUploaded }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Free the preview's memory when it's replaced or the dialog closes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choose = (event) => {
    const chosen = event.target.files[0];
    event.target.value = ""; // lets the same file be chosen again after an error
    setError("");

    if (!chosen) return;
    if (!ALLOWED_TYPES.includes(chosen.type)) {
      setError("Please choose a PNG, JPEG, GIF or WebP image.");
      return;
    }
    if (chosen.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`Please choose an image smaller than ${MAX_SIZE_MB} MB.`);
      return;
    }

    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  };

  const save = async () => {
    if (!file) {
      setError("Please choose a picture first.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      // A random name, so two uploads can never clash.
      const extension = file.type.split("/")[1];
      const storageRef = ref(storage, `Images/${crypto.randomUUID()}.${extension}`);

      await uploadBytes(storageRef, file, { contentType: file.type });
      const url = await getDownloadURL(storageRef);

      const response = await API.updateMyPhoto({ pic: url });
      if (!response.ok) {
        const { msg } = await response.json().catch(() => ({}));
        throw new Error(msg || "Couldn't save your new photo.");
      }

      onUploaded(url);
      toggle();
    } catch (err) {
      console.error("Photo upload failed:", err);
      setError(
        err.code?.startsWith("storage/")
          ? "The upload failed. Please try again."
          : err.message
      );
      setUploading(false);
    }
  };

  return (
    <div className="text-center">
      <Avatar
        size="xl"
        src={preview || currentPicture}
        firstName={firstName}
        lastName={lastName}
      />

      <div className="mt-4">
        <label className="btn btn-outline-primary btn-sm mb-0">
          Choose a picture
          <input
            type="file"
            accept={ALLOWED_TYPES.join(",")}
            onChange={choose}
            disabled={uploading}
            hidden
          />
        </label>
        <p className="text-muted small mt-2 mb-0">
          PNG, JPEG, GIF or WebP, up to {MAX_SIZE_MB} MB.
        </p>
      </div>

      {error && (
        <Alert color="danger" className="mt-3 mb-0 py-2">
          {error}
        </Alert>
      )}

      <div className="mt-4">
        <Button color="secondary" onClick={toggle} disabled={uploading}>
          Cancel
        </Button>
        <Button color="success" onClick={save} disabled={!file || uploading}>
          {uploading ? "Saving…" : "Save photo"}
        </Button>
      </div>
    </div>
  );
};

export default UpdatePhoto;
