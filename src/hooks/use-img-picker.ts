import { decodeJpegBase64, type SampleableImage } from "@/utils/image-color";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import { Alert } from "react-native";

export function useImagePicker() {
  // Holds the local device file URI (e.g. file:///.../cache/img.jpg)
  const [localImgUri, setLocalImgUri] = useState<string | null>(null);
  const [colorSampler, setColorSampler] = useState<SampleableImage | null>(
    null,
  );
  const [isPreparingColorSampler, setIsPreparingColorSampler] = useState(false);
  const samplerRequest = useRef(0);

  const prepareColorSampler = async (
    uri: string,
    width: number,
    height: number,
  ) => {
    const requestId = ++samplerRequest.current;
    setColorSampler(null);
    setIsPreparingColorSampler(true);

    try {
      const resize = width >= height ? { width: 512 } : { height: 512 };
      const resizedImage = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize }],
        {
          base64: true,
          compress: 1,
          format: ImageManipulator.SaveFormat.JPEG,
        },
      );

      if (!resizedImage.base64) {
        throw new Error("Image processing did not return pixel data.");
      }

      if (requestId === samplerRequest.current) {
        setColorSampler(decodeJpegBase64(resizedImage.base64));
      }
    } catch (error) {
      if (requestId === samplerRequest.current) {
        console.error("Could not prepare image color sampler:", error);
        Alert.alert(
          "Color picker unavailable",
          "You can still enter the color code manually.",
        );
      }
    } finally {
      if (requestId === samplerRequest.current) {
        setIsPreparingColorSampler(false);
      }
    }
  };

  const selectImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission required.",
        "Permission to access the media library is required.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setLocalImgUri(asset.uri);
      void prepareColorSampler(asset.uri, asset.width, asset.height);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission required",
        "Permission to access the camera is required.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setLocalImgUri(asset.uri);
      void prepareColorSampler(asset.uri, asset.width, asset.height);
    }
  };

  return {
    localImgUri,
    colorSampler,
    isPreparingColorSampler,
    selectImage,
    takePhoto,
  };
}
