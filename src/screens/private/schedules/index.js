import React, { useEffect, useState } from "react";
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
  Box,
  Badge,
  Avatar,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import Only from "../../../assets/images/onlyonehitron_white.png";
import NoDevices from "../../../assets/images/articles.png";
import Loading from "../../../components/Loading";

export default function Schedules(props) {
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState([]);
  const [requestError, setRequestError] = useState(false);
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
      getSchedules();
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        getSchedules();
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const getSchedules = async () => {
    setLoading(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + "/api/v1/private/devices/schedules/list",
        config
      );

      setRequestError(false);
      setData(response.data);
    } catch (error) {
      setRequestError(true);
    }

    setLoading(false);
  };

  const formatDayWeek = (w) => {
    switch (w) {
      case "Monday":
        return "Segunda";

      case "Tuesday":
        return "Terça";

      case "Wednesday":
        return "Quarta";

      case "Thursday":
        return "Quinta";

      case "Friday":
        return "Sexta";

      case "Saturday":
        return "Sábado";

      case "Sunday":
        return "Domingo";
    }
  };

  const deleteSchedule = (row) => {
    Alert.alert(
      "Excluir agendamento",
      "Tem certeza que deseja excluir este agendamento",
      [
        {
          text: "Não",
          style: "cancel",
        },
        {
          text: "Sim",
          onPress: () => deleteScheduleRequest(row),
        },
      ]
    );
  };

  const deleteScheduleRequest = async (row) => {
    setLoadingFallback(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.delete(
        `${endPoint}/api/v1/private/devices/schedules/delete/${row.id}`,
        config
      );

      getSchedules();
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

      <SafeAreaView style={styles.container}>
        {loadingUserData ? (
          <>
            <View style={{ flex: 1 }}>
              <ScrollView
                contentContainerStyle={{ flexGrow: 1 }}
                bg="#B62228"
              ></ScrollView>
            </View>
          </>
        ) : (
          <>
            <View style={{ flex: 1 }} bg="white">
              <Header data={userData} bg={"white"} />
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
                    ) : (
                      <>
                        {data.length === 0 ? (
                          <>
                            <View style={styles.noDataCard} bg={"gray.300"}>
                              <View style={styles.noDataContainer}>
                                <Image
                                  source={NoDevices}
                                  style={styles.noContacts}
                                />
                              </View>

                              <View style={styles.noDataTitleContainer}>
                                <Text
                                  color={"black"}
                                  fontWeight={"bold"}
                                  fontSize={15}
                                >
                                  Nenhum agendamento localizado.
                                </Text>

                                <Text
                                  color={"black"}
                                  fontWeight={"400"}
                                  fontSize={13}
                                  textAlign={"center"}
                                  mt="1"
                                >
                                  Selecione a opção abaixo e siga as intruções{" "}
                                  {"\n"} para cadastrar um novo agendamento.
                                </Text>
                              </View>
                            </View>

                            <View style={styles.buttonContainer}>
                              <Button
                                mt="2"
                                colorScheme="purple"
                                leftIcon={
                                  <MaterialIcons
                                    name={"alarm"}
                                    size={20}
                                    color="white"
                                  />
                                }
                                onPress={() =>
                                  navigation.navigate(
                                    "CreateSchedulesStackNavigator"
                                  )
                                }
                              >
                                Criar novo agendamento
                              </Button>
                            </View>
                          </>
                        ) : (
                          <>
                            <View style={styles.buttonContainer}>
                              <Button
                                mt="2"
                                colorScheme="purple"
                                leftIcon={
                                  <MaterialIcons
                                    name={"alarm"}
                                    size={20}
                                    color="white"
                                  />
                                }
                                onPress={() =>
                                  navigation.navigate(
                                    "CreateSchedulesStackNavigator"
                                  )
                                }
                              >
                                Criar novo agendamento
                              </Button>
                            </View>

                            <View style={styles.flexRow}>
                              {data?.map((row, index) => {
                                return (
                                  <Pressable
                                    bg="gray.300"
                                    borderColor="black"
                                    rounded="8"
                                    shadow={5}
                                    key={index}
                                    style={styles.deviceItem}
                                    onPress={() => deleteSchedule(row)}
                                  >
                                    <Box>
                                      <View
                                        style={{
                                          display: "flex",
                                          flexDirection: "row",
                                        }}
                                      >
                                        <View
                                          style={{
                                            width: "100%",
                                            justifyContent: "center",
                                            margin: 10,
                                          }}
                                        >
                                          <Text
                                            color="black"
                                            fontWeight={"bold"}
                                            fontSize={15}
                                          >
                                            Nome: {row.description}
                                          </Text>
                                          <Text color="black" mt="2">
                                            Dispositivo: {row.device.name}{" "}
                                          </Text>
                                          <Text color="black" mt="2">
                                            Horário da execução:{" "}
                                            {row.configuration.time}{" "}
                                          </Text>
                                          <Text color="black" mt="2">
                                            Dias de execução:{" "}
                                            {row.configuration.days.map(
                                              (r, i) => {
                                                return (
                                                  <Text
                                                    key={i}
                                                    color={"red.500"}
                                                  >
                                                    {formatDayWeek(r)} &nbsp;
                                                  </Text>
                                                );
                                              }
                                            )}{" "}
                                          </Text>
                                          <Text color="black" mt="2">
                                            Última execução:{" "}
                                            {row.last_execution}{" "}
                                          </Text>
                                          {/* <Text color='white'>Nº dispositivos: {row.devices.length}</Text> */}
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
    width: 150,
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
