import React, { useEffect } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialIcons } from "@expo/vector-icons";

import {
  MainStackNavigator,
  DeviceStackNavigator,
  ContactsStackNavigator,
  ProfileStackNavigator,
} from "./StackNavigator";
import { Platform, View } from "react-native";

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator(props) {
  return (
    <Tab.Navigator
      initialRouteName={props.route.params.screen}
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === "BottomHome") {
            iconName = "home";
          } else if (route.name === "BottomProfile") {
            iconName = "person-pin";
          } else if (route.name === "BottomDevices") {
            iconName = "devices";
          } else if (route.name === "BottomContacts") {
            iconName = "group";
          }

          return <MaterialIcons name={iconName} size={20} color={color} />;
        },

        tabBarInactiveTintColor: "white",

        tabBarActiveTintColor: "#201E1F",
        tabBarInactiveTintColor: "white",
        tabBarStyle: {
          position: "absolute",
          height: Platform.OS === "ios" ? "10%" : 50,
        },

        tabBarBackground: () => (
          <View
            style={{
              backgroundColor: "#b62228",
              width: "100%",
              marginTop: -0.2,
              height: "100%",
              borderTopWidth: 1,
              borderColor: "#262626",
              zIndex: 2,
            }}
          />
        ),
      })}
    >
      <Tab.Screen
        name="BottomHome"
        component={MainStackNavigator}
        options={{
          title: "Início",
          headerShown: false,
        }}
      />

      <Tab.Screen
        name="BottomDevices"
        component={DeviceStackNavigator}
        options={{
          title: "Dispositivos",
          headerShown: false,
        }}
      />

      <Tab.Screen
        name="BottomContacts"
        component={ContactsStackNavigator}
        options={{
          title: "Contatos",
          headerShown: false,
        }}
      />

      <Tab.Screen
        name="BottomProfile"
        component={ProfileStackNavigator}
        options={{
          title: "Perfil",
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
