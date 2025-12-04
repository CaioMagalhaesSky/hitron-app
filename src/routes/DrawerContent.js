import { useContext, useEffect, useState } from "react";
import { Image, StyleSheet } from "react-native";
import { View, Text, Avatar } from "native-base";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { DrawerItem } from "@react-navigation/drawer";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import AuthContext from "../context/Auth";
import { version } from "./../constants/default";
import { getData } from "../functions/Storage";

import Logoonlyonehitron from "../assets/images/hitron_white.png";

export default function (props) {
  const [userData, setUserData] = useState(false);
  const [loading, setLoading] = useState(true);

  const { logoutUser } = useContext(AuthContext);

  const navigation = useNavigation();

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoading(false);
    }
  }, [userData]);

  const menu = [
    {
      name: "Home",
      label: "Início",
      icon: "home",
      active: false,
    },
    {
      name: "BottomDevices",
      label: "Dispositivos",
      icon: "devices",
      active: false,
    },
    {
      name: "AmbientStackNavigator",
      label: "Ambientes",
      icon: "home-work",
      active: false,
    },
    {
      name: "GroupsStackNavigator",
      label: "Grupos",
      icon: "groups",
      active: false,
    },
    {
      name: "ListSchedulesStackNavigator",
      label: "Agendamentos",
      icon: "alarm",
      active: false,
    },
    {
      name: "BottomContacts",
      label: "Contatos",
      icon: "group",
      active: false,
    },
    {
      name: "NotificationsStackNavigator",
      label: "Notificações",
      icon: "notifications",
      active: false,
    },

    {
      name: "BottomProfile",
      label: "Perfil",
      icon: "person-pin",
      active: false,
    },

    {
      name: "AboutStackNavigator",
      label: "Sobre",
      icon: "info",
      active: false,
    },
  ];

  return (
    <View bg="#b62228" style={{ flex: 1 }}>
      <DrawerContentScrollView {...props}>
        {loading ? (
          <></>
        ) : (
          <>
            <View style={styles.logoContainer}>
              <Image source={Logoonlyonehitron} style={styles.logo} />
            </View>

            <View style={styles.userContainer}>
              <View>
                <Avatar bg="white" mr="1" mt="2" mb="2" size={"md"}>
                  <Text color="black" fontSize={30} fontWeight={700}>
                    {" "}
                    {userData ? userData.name[0] : ""}{" "}
                  </Text>
                </Avatar>
              </View>

              <View>
                <Text mt="3" color="white">
                  {" "}
                  {userData ? userData.name : ""}{" "}
                </Text>
              </View>
            </View>

            <View style={styles.menuSection}>
              {menu.map((row, index) => {
                return (
                  <DrawerItem
                    key={index}
                    style={styles.drawerItem}
                    labelStyle={styles.drawerLabel}
                    icon={() => (
                      <MaterialIcons
                        name={row.icon}
                        size={20}
                        color={"white"}
                      />
                    )}
                    label={row.label}
                    onPress={() => {
                      navigation.navigate(row.name);
                    }}
                  />
                );
              })}

              <DrawerItem
                name="Sair"
                icon={() => (
                  <MaterialIcons name="logout" size={20} color={"white"} />
                )}
                style={styles.drawerItem}
                labelStyle={styles.drawerLabel}
                label={"Sair"}
                onPress={() => logoutUser()}
              />

              <View
                style={{
                  marginTop: 15,
                  marginBottom: 10,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text fontSize="xs" color="white">
                  Hitron © <Text fontSize="2xs">v{version}</Text>
                </Text>
                <Text fontSize="2xs" color="white">
                  Todos os direitos reservados.
                </Text>
              </View>
            </View>
          </>
        )}
        {/* PROFILE */}
      </DrawerContentScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  logoContainer: {
    height: 60,
    display: "flex",
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center",
  },

  logo: {
    resizeMode: "contain",
    width: "50%",
  },

  userContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  menuSection: {
    marginTop: 10,
  },

  drawerItem: {
    borderWidth: 1,
    borderColor: "white",
  },

  drawerLabel: {
    color: "white",
    fontWeight: "bold",
  },
});
