import React, { useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Box,
  Badge,
  ScrollView,
  Button,
  Spinner,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { Image, Platform, SafeAreaView, StyleSheet } from "react-native";
import axios from "axios";

import { getData, storeData } from "../../../functions/Storage";
import Header from "../../../components/Header";
import NoAmbients from "../../../assets/images/server.png";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import Loading from "../../../components/Loading";
import Blink from "../../../components/Blink";
import Notifications from "./notifications";
import AuthContext from "../../../context/Auth";

export default function Home(props) {
  const navigation = useNavigation();
  const { logoutUser } = useContext(AuthContext);

  const [userData, setUserData] = useState(null);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [loadingFallback, setLoadingFallback] = useState(false);
  const [intervalId, setIntervalId] = useState(false);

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
      getAmbients(true, token);
    }
  }, [token]);

  useEffect(() => {
    const openScreen = navigation.addListener("focus", () => {
      const fetchData = async () => {
        const token = await getData("@onlyonehitron-token");

        var id = setInterval(() => {
          getAmbients(false, token);
        }, 8000);

        setIntervalId(id);

        navigation.addListener("blur", () => {
          clearInterval(id);
        });
      };
      fetchData().catch(console.error);
    });
    return openScreen;
  }, [navigation]);

  const goToAmbient = async (id, name) => {
    setLoadingFallback(true);
    await storeData(
      "@onlyonehitron-app-cache",
      JSON.stringify({ id: id, name: name })
    );
    setLoadingFallback(false);
    navigation.navigate("OpenAmbientStackNavigator");
  };

  const getAmbients = async (loading, t) => {
    if (loading) {
      setLoading(true);
    }

    try {
      const response = await axios.get(
        endPoint + "/api/v1/private/ambients/list",
        {
          headers: { Authorization: `Bearer ${t}` },
        }
      );

      // console.log(response)
      setData(response.data);
      // console.log(response.data);
      setRequestError(false);
    } catch (error) {
      // console.log(error);
      setRequestError(true);
      if (error.response.data.message === "Unauthenticated.") {
        // await storeData("@onlyonehitron-refresh", true);
        // logoutUser(true);
      }
    }

    if (loading) {
      setLoading(false);
    }
  };

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        getAmbients(true, token);
      }
    });
    return checkScreen;
  }, [navigation, token]);

  return (
    <>
      {Platform.OS === "ios" ? (
        <View
          style={{
            backgroundColor: "#b62228",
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
            <Header data={userData} />
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="gray.600"
            ></ScrollView>
          </View>
        ) : (
          <>
            <Notifications />
            <View style={{ flex: 1 }}>
              <Header data={userData} />
              <Loading visible={loadingFallback} />

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <Spinner
                      accessibilityLabel="Loading..."
                      color="#B62228"
                      size="lg"
                    />
                    <Text color={"white"}>Carregando...</Text>
                  </View>
                ) : requestError ? (
                  <>
                    <View style={styles.noDataCard} bg={"gray.700"}>
                      <View style={styles.noDataContainer}>
                        <Image source={Bug} style={styles.noDataImage} />
                      </View>

                      <View style={styles.noDataTitleContainer}>
                        <Text color={"white"} fontWeight={"bold"} fontSize={15}>
                          Encontramos um erro!
                        </Text>

                        <Text
                          color={"white"}
                          fontWeight={"400"}
                          fontSize={13}
                          textAlign={"center"}
                          mt="1"
                        >
                          Não foi possível concluir solicitação. {"\n"} Estamos
                          corrigindo o mais rápido possível.
                        </Text>
                      </View>
                    </View>
                  </>
                ) : data.length === 0 ? (
                  <>
                    <View style={styles.noDataCard} bg={"blue.100"}>
                      <View style={styles.noDataContainer}>
                        <Image source={NoAmbients} style={styles.noDataImage} />
                      </View>

                      <View style={styles.noDataTitleContainer}>
                        <Text color={"black"} fontWeight={"bold"} fontSize={15}>
                          Nenhum ambiente cadastrado.
                        </Text>

                        <Text
                          color={"black"}
                          fontWeight={"400"}
                          fontSize={13}
                          textAlign={"center"}
                          mt="1"
                        >
                          Selecione a opção abaixo e siga as intruções {"\n"}{" "}
                          para cadastrar um novo ambiente.
                        </Text>
                      </View>
                    </View>

                    <View style={styles.buttonContainer}>
                      <Button
                        mt="2"
                        colorScheme="red"
                        leftIcon={
                          <MaterialIcons
                            name={"add-circle"}
                            size={20}
                            color="white"
                          />
                        }
                        onPress={() =>
                          navigation.navigate("NewAmbientStackNavigator")
                        }
                      >
                        Cadastrar novo ambiente
                      </Button>
                    </View>
                  </>
                ) : (
                  <View style={styles.flexRow}>
                    {data && data.length > 0
                      ? data.map((row, index) => {
                          let error = false;

                          if (row.devices.find((e) => e.device.error === 1)) {
                            error = true;
                          }

                          return (
                            <View
                              key={index}
                              style={{
                                width: "30%",
                                margin: "1%",
                              }}
                            >
                              <Pressable
                                bg="gray.200"
                                borderColor="muted.200"
                                rounded="8"
                                shadow={3}
                                onPress={() => goToAmbient(row.id, row.name)}
                              >
                                <Box>
                                  <Badge
                                    bg={error ? "red.700" : "gray.400"}
                                    _text={{
                                      color: "black",
                                      fontSize: 9,
                                    }}
                                    variant="solid"
                                    roundedTopRight={"8"}
                                    roundedTopLeft={"8"}
                                  >
                                    {row.name}
                                  </Badge>

                                  <View
                                    mt="3"
                                    style={{
                                      display: "flex",
                                      justifyContent: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <Blink visible={error ? true : false}>
                                      <MaterialIcons
                                        name={
                                          error
                                            ? "cancel"
                                            : row.icon
                                            ? row.icon
                                            : "help"
                                        }
                                        size={50}
                                        color={error ? "#ef4444" : "#000"}
                                      />
                                    </Blink>
                                  </View>

                                  <View
                                    mt="2"
                                    mb={"2"}
                                    style={{
                                      display: "flex",
                                      justifyContent: "center",
                                      alignItems: "center",
                                    }}
                                  >
                                    <Text color={"gray.800"} fontSize={8}>
                                      {row.devices[0]
                                        ? row?.devices[0].device?.updated_at
                                        : ""}
                                    </Text>
                                    <Text
                                      color={"gray.800"}
                                      fontWeight="bold"
                                      fontSize={9}
                                    >
                                      Ult. atualização
                                    </Text>
                                  </View>
                                </Box>
                              </Pressable>
                            </View>
                          );
                        })
                      : false}
                  </View>
                )}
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

  flexRow: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
  },

  noDataContainer: {
    height: 200,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  noDataImage: {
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

  loadingContainer: {
    marginTop: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});
