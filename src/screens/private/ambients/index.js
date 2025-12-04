import React, { useEffect, useState } from "react";
import { Alert, Image, Platform, StyleSheet } from "react-native";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  Button,
  Pressable,
  Box,
  Avatar,
} from "native-base";
import axios from "axios";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

import Header from "../../../components/Header";
import { getData, storeData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";

import NoDevices from "../../../assets/images/town.png";
import Bug from "../../../assets/images/bug.png";
import Loading from "../../../components/Loading";

export default function Ambients(props) {
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState([]);
  const [requestError, setRequestError] = useState(false);
  const [modalView, setModalView] = useState(false);
  const [loadingFallback, setLoadingFallback] = useState(false);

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
      getAmbients();
    }
  }, [token]);

  const getAmbients = async () => {
    setLoading(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + "/api/v1/private/ambients/list",
        config
      );

      setRequestError(false);
      setData(response.data);
    } catch (error) {
      setRequestError(true);
      if (error.response.data.message === "Unauthenticated.") {
        await storeData("@onlyonehitron-refresh", true);
        logoutUser(true);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        getAmbients();
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const viewAmbient = async (id) => {
    await storeData("@onlyonehitron-app-cache", JSON.stringify({ id: id }));
    await navigation.navigate("EditAmbientStackNavigator");
  };

  const callDeleteAmbient = (row) => {
    Alert.alert(
      "Excluir ambiente",
      "Tem certeza que deseja excluir este ambiente",
      [
        {
          text: "Não",
          style: "cancel",
        },
        {
          text: "Sim",
          onPress: () => deleteAmbient(row),
        },
      ]
    );
  };

  const deleteAmbient = async (row) => {
    setLoadingFallback(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.delete(
        `${endPoint}/api/v1/private/ambients/delete/${row.id}`,
        config
      );

      getAmbients();
    } catch (error) {
      console.log(error);
    }
    setLoadingFallback(false);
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

      <SafeAreaView style={{ flex: 1 }}>
        {loadingUserData ? (
          <View style={{ flex: 1 }}>
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="#B62228"
            ></ScrollView>
          </View>
        ) : (
          <>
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
                    <Text color={"black"}>Carregando...</Text>
                  </View>
                ) : (
                  <>
                    {requestError ? (
                      <>
                        <View style={styles.noDataCard} bg={"gray.300"}>
                          <View style={styles.noDataContainer}>
                            <Image source={Bug} style={styles.noDataImage} />
                          </View>

                          <View style={styles.noDataTitleContainer}>
                            <Text
                              color={"black"}
                              fontWeight={"bold"}
                              fontSize={15}
                            >
                              Encontramos um erro!
                            </Text>

                            <Text
                              color={"black"}
                              fontWeight={"400"}
                              fontSize={13}
                              textAlign={"center"}
                              mt="1"
                            >
                              Não foi possível concluir solicitação. {"\n"}{" "}
                              Estamos corrigindo o mais rápido possível.
                            </Text>
                          </View>
                        </View>
                      </>
                    ) : data.length === 0 ? (
                      <>
                        <View style={styles.noDataCard} bg={"gray.300"}>
                          <View style={styles.noDataContainer}>
                            <Image
                              source={NoDevices}
                              style={styles.noDataImage}
                            />
                          </View>

                          <View style={styles.noDataTitleContainer}>
                            <Text
                              color={"black"}
                              fontWeight={"bold"}
                              fontSize={15}
                            >
                              Nenhum ambiente cadastrado.
                            </Text>

                            <Text
                              color={"black"}
                              fontWeight={"400"}
                              fontSize={13}
                              textAlign={"center"}
                              mt="1"
                            >
                              Selecione a opção abaixo e siga as intruções{" "}
                              {"\n"} para criar um novo ambiente.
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
                      <>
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

                        <View style={styles.flexRow}>
                          {data?.map((row, index) => {
                            return (
                              <Pressable
                                bg="gray.200"
                                borderColor="muted.800"
                                rounded="8"
                                shadow={3}
                                key={index}
                                style={styles.deviceItem}
                                onPress={() => viewAmbient(row.id, row)}
                                onLongPress={() => callDeleteAmbient(row)}
                              >
                                <Box>
                                  <View
                                    style={{
                                      display: "flex",
                                      flexDirection: "row",
                                      height: 70,
                                    }}
                                  >
                                    <View
                                      style={{
                                        width: "20%",
                                        justifyContent: "center",
                                        alignItems: "center",
                                      }}
                                    >
                                      <Avatar
                                        bg={
                                          row.ambient_type.color
                                            ? row.ambient_type.color
                                            : "tertiary.500"
                                        }
                                        mr="1"
                                        size={12}
                                      >
                                        <MaterialIcons
                                          name={
                                            row.ambient_type.icon
                                              ? row.ambient_type.icon
                                              : "device-unknown"
                                          }
                                          size={20}
                                          color="black"
                                        />
                                      </Avatar>
                                    </View>
                                    <View
                                      style={{
                                        width: "80%",
                                        justifyContent: "center",
                                      }}
                                    >
                                      <Text
                                        color="black"
                                        fontWeight={"bold"}
                                        fontSize={15}
                                      >
                                        Nome: {row.name}
                                      </Text>
                                      <Text color="black">
                                        Tipo: {row.ambient_type.name}{" "}
                                      </Text>
                                      <Text color="black">
                                        Nº dispositivos: {row.devices.length}
                                      </Text>
                                    </View>
                                  </View>
                                </Box>
                              </Pressable>
                            );
                          })}
                        </View>
                      </>
                    )}
                  </>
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
