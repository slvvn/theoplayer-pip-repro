import {
  DEFAULT_THEOPLAYER_THEME,
  PipButton,
  UiContainer,
} from "@theoplayer/react-native-ui";
import { useState } from "react";
import { Dimensions, View } from "react-native";
import { THEOplayer, THEOplayerView } from "react-native-theoplayer";

export default function Index() {
  const [player, setPlayer] = useState<THEOplayer | null>(null);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <THEOplayerView
        style={{
          width: Dimensions.get("window").width,
          height: (Dimensions.get("window").width * 9) / 16,
        }}
        config={{
          license: process.env.EXPO_PUBLIC_THEOPLAYER_LICENSE_KEY,
        }}
        onPlayerReady={(player) => {
          player.autoplay = true;
          player.pipConfiguration = {
            startsAutomatically: true,
            reparentPip: true,
            retainPipOnSourceChange: true,
          };
          player.source = {
            sources: [
              {
                src: "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
              },
            ],
          };
          setPlayer(player);
        }}
      >
        {player && (
          <UiContainer
            player={player}
            theme={DEFAULT_THEOPLAYER_THEME}
            top={<PipButton style={{ width: 40, height: 40 }} />}
          />
        )}
      </THEOplayerView>
    </View>
  );
}
