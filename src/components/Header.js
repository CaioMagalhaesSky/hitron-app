import React from "react";
import { Platform, StatusBar, View } from "react-native";
import { Avatar, Text } from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import { TouchableOpacity } from "react-native-gesture-handler";

export default function Header(props) {
  const navigation = useNavigation();

  const openMenu = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <>
     <StatusBar
        animated={true}
        backgroundColor="#18181b"
        barStyle={Platform.OS === "ios" ? "light-content" : "light-content"}
        translucent={Platform.OS === "ios" ? true : false}
      />

      <View
        style={{
          backgroundColor: props.bg === "gray.700" ? "#3f3f46" : props.bg,
        }}
      >
        <View
          style={{
            height: 50,
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
            backgroundColor: "#B62228",
          }}
        >
          <View
            style={{
              display: "flex",
              flexDirection: "row",
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <View
              style={{
                width: "50%",
              }}
            >
              <MaterialIcons
                style={{
                  marginLeft: 10,
                }}
                onPress={() => openMenu()}
                name={"menu"}
                size={30}
                color="white"
              />
            </View>

            <View
              style={{
                width: "50%",
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "flex-end",
                flexDirection: "row",
              }}
            >
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate("NotificationsStackNavigator")
                }
              >
                <MaterialIcons
                  style={{
                    marginRight: 10,
                  }}
                  name={"notifications-none"}
                  size={24}
                  color="white"
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={{
                  marginRight: 10,
                }}
                onPress={() => navigation.navigate("BottomProfile")}
              >
                <Avatar bg="white" mr="1" size={7}>
                  <Text color="black">{props.data?.name[0]}</Text>
                </Avatar>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </>
  );
}
