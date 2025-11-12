import { Platform } from "react-native";
import { ref, uploadString, getDownloadURL, uploadBytes } from "firebase/storage";
import * as FileSystem from "expo-file-system";
import { storage } from "@services/firebase";

function guessContentType(uri: string) {
  const extension = uri.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "heic":
    case "heif":
      return "image/heic";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
}

export async function uploadImageAsync(localUri: string, key: string) {
  const storageRef = ref(storage, key);

  if (Platform.OS === "web") {
    const response = await fetch(localUri);
    const blob = await response.blob();
    await uploadBytes(storageRef, blob, {
      contentType: blob.type || guessContentType(localUri),
    });
  } else {
    const fileInfo = await FileSystem.getInfoAsync(localUri);

    if (!fileInfo.exists) {
      throw new Error("선택한 이미지 파일을 찾을 수 없습니다.");
    }

    const base64Data = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    const metadata = { contentType: guessContentType(localUri) };
    await uploadString(storageRef, base64Data, "base64", metadata);
  }

  return getDownloadURL(storageRef);
}
