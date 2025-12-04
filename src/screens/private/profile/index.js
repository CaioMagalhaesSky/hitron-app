import React, { useContext, useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  Button,
  Pressable,
  HStack,
  Center,
  Box,
  Badge,
  Spacer,
  Flex,
  Avatar,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import NoDevices from "../../../assets/images/team_up.png";
import NoInvites from "../../../assets/images/editable.png";
import Loading from "../../../components/Loading";
import AuthContext from "../../../context/Auth";

export default function Profile(props) {
  const { logoutUser } = useContext(AuthContext);

  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState([]);
  const [requestError, setRequestError] = useState(false);
  const [loadingFallback, setLoadingFallback] = useState();

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoadingUserData(false);
    }
  }, [userData]);

  useEffect(() => {
    async function fetchData() {
      setToken(await getData("@onlyonehitron-token"));
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (token) {
      // getContacts()
      // getInvites()
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        // getContacts()
        // getInvites()
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const deleteAccount = async () => {
    Alert.alert(
      "Exclusão de conta",
      "Tem certeza que deseja excluir este cadastro?",
      [
        {
          text: "Sim",
          onPress: () => logoutUser(),
          style: "cancel",
        },
        { text: "Não", onPress: () => null },
      ]
    );
  };

  return (
    <>
      {Platform.OS === "ios" ? (
        <View
          style={{
            backgroundColor: "#B62228",
            width: "100%",
            height: "100%",
            position: "absolute",
          }}
        ></View>
      ) : (
        false
      )}

      <SafeAreaView style={styles.container}>
        {loadingUserData ? (
          <View style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="#B62228"
            ></ScrollView>
          </View>
        ) : (
          <>
            <View style={{ flex: 1 }} bg="white">
              <Header data={userData} bg={"white"} />
              <Loading visible={loadingFallback} />

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                <View
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  mt={16}
                >
                  <View
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Avatar bg="green.600" mr="1" size={32}>
                      <Text color="white" fontSize={60} fontWeight={700}>
                        {" "}
                        {userData ? userData.name[0] : ""}{" "}
                      </Text>
                    </Avatar>
                  </View>
                </View>

                <View style={{ margin: 20 }}>
                  <View
                    style={{
                      display: "flex",
                      justifyContent: "flex-start",
                      alignItems: "flex-start",
                    }}
                    mt={16}
                  >
                    <Text color="black" fontWeight={"bold"} fontSize={15}>
                      Nome: {userData ? userData.name : ""}
                    </Text>
                    <Text color="black" fontWeight={"normal"} fontSize={15}>
                      Email: {userData ? userData.email : ""}
                    </Text>
                    <Text color="black" fontWeight={"normal"} fontSize={15}>
                      Data do cadastro: {userData ? userData.created_at : ""}
                    </Text>
                  </View>
                </View>

                <View style={styles.buttonContainer}>
                  <Button
                    mt="2"
                    colorScheme="danger"
                    leftIcon={
                      <MaterialIcons name={"info"} size={20} color="white" />
                    }
                    onPress={() => deleteAccount()}
                  >
                    Excluir conta
                  </Button>
                </View>
              </ScrollView>
            </View>
          </>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  loadingContainer: {
    marginTop: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataContainer: {
    height: 200,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataContacts: {
    height: 300,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataImage: {
    resizeMode: "contain",
    width: 250,
  },

  noContacts: {
    resizeMode: "contain",
    width: 250,
  },

  noDataCard: {
    margin: 20,
    borderRadius: 20,
  },

  noDataTitleContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },

  buttonContainer: {
    marginLeft: 20,
    marginRight: 20,
  },

  flexRow: {
    marginBottom: 70,
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
    marginLeft: 20,
    marginRight: 20,
  },

  deviceItem: {
    width: "100%",
    margin: "1%",
    minHeight: 70,
  },
});
