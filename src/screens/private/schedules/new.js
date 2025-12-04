import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Image, TouchableOpacity } from "react-native";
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
  Actionsheet,
  FormControl,
  Input,
  useToast,
} from "native-base";
import { MaterialIcons } from "@expo/vector-icons";

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import Only from "../../../assets/images/onlyonehitron_white.png";
import NoDevices from "../../../assets/images/articles.png";
import Loading from "../../../components/Loading";
import Checkbox from "expo-checkbox";
import { useMaskedInputProps } from "react-native-mask-input";
import { DefaultToast } from "../../../components/CustomToast";

export default function Schedules(props) {
  const toast = useToast();

  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [token, setToken] = useState(false);
  const [data, setData] = useState([]);
  const [requestError, setRequestError] = useState(false);
  const [loadingFallback, setLoadingFallback] = useState(false);
  const [deviceActions, setDeviceActions] = useState(false);
  const [deviceSelected, setDeviceSelected] = useState(false);
  const [devices, setDevices] = useState([]);
  const [formData, setFormData] = useState({});
  const [feedback, setFeedback] = useState([]);
  const [feedbackSelected, setFeedbackSelected] = useState(false);
  const [status, setStatus] = useState([]);
  const [statusSelected, setStatusSelected] = useState(false);
  const [week, setWeek] = useState([
    { name: "Segunda", value: "Monday" },
    { name: "Terça", value: "Tuesday" },
    { name: "Quarta", value: "Wednesday" },
    { name: "Quinta", value: "Thursday" },
    { name: "Sexta", value: "Friday" },
    { name: "Sábado", value: "Saturday" },
    { name: "Domingo", value: "Sunday" },
  ]);
  const [weekSelected, setWeekSelected] = useState([]);
  const [time, setTime] = useState("");
  const [loadingForm, setLoadingForm] = useState(false);

  const maskedInputProps = useMaskedInputProps({
    value: time,
    onChangeText: setTime,
    mask: [/[0-9]/, /[0-9]/, ":", /[0-9]/, /[0-9]/],
  });

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (userData !== null) {
      setLoadingUserData(false);
      setStatusSelected(false);
      setFormData(false);
      setWeekSelected([]);
      setDeviceSelected(false);
      setFeedbackSelected(false);
      setTime(false);
    }
  }, [userData]);

  useEffect(() => {
    async function fetchData() {
      setToken(await getData("@onlyonehitron-token"));
      setStatusSelected([]);
      setFormData(false);
      setWeekSelected([]);
      setDeviceSelected(false);
      setTime(false);
      setFeedbackSelected(false);
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (token) {
      getDevices();
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        getDevices();
        setStatusSelected([]);
        setFormData(false);
        setWeekSelected([]);
        setDeviceSelected(false);
        setTime(false);
        setFeedbackSelected(false);
      }
    });
    return checkScreen;
  }, [navigation, token]);

  useEffect(() => {
    if (deviceSelected) {
      console.log(deviceSelected);
      if (deviceSelected.feedback.find((e) => e.configuration.status)) {
        setFeedback(deviceSelected.feedback);
      } else {
        setFeedback([]);
      }
    } else {
      setFeedback([]);
    }
  }, [deviceSelected]);

  useEffect(() => {
    if (feedbackSelected) {
      //Portao enrolar => 1
      //Portao automatico => 2
      //Module => 3
      switch (deviceSelected.device_type_id) {
        case 1:
          setStatus([
            {
              label: "Abrir",
              status: -1,
              command: "PE1",
            },
            {
              label: "Fechar",
              status: 1,
              command: "PE2",
            },
          ]);
          break;

        case 2:
          setStatus([
            {
              label: "Abrir",
              status: 1,
              command: "GP1",
            },
            {
              label: "Fechar",
              status: 0,
              command: "GP1",
            },
          ]);
          break;

        case 3:
          setStatus([
            {
              label: "Ligar",
              status: 1,
              command: "GP1",
            },
            {
              label: "Desligar",
              status: 0,
              command: "GP1",
            },
          ]);
          break;
        default:
          setStatus([
            {
              label: "Ligar",
              status: 1,
              command: feedbackSelected.function,
            },
            {
              label: "Desligar",
              status: 0,
              command: feedbackSelected.function,
            },
          ]);
          break;
      }
    }
  }, [feedbackSelected]);

  const getDevices = async () => {
    setLoading(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + "/api/v1/private/devices/list",
        config
      );

      setDevices(response.data);
    } catch (error) {
      console.log(error.response);
    }

    setLoading(false);
  };

  const toogleWeek = async (row) => {
    if (weekSelected.find((e) => e === row.value)) {
      setWeekSelected(
        weekSelected.filter(function (e) {
          return e !== row.value;
        })
      );
    } else {
      setWeekSelected([...weekSelected, row.value]);
    }
  };

  const submitSchedule = async () => {
    setLoadingForm(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      let request = {
        device: deviceSelected.id,
        description: formData.name,
        command: feedbackSelected.function,
        configuration: {
          days: weekSelected,
          time: time,
          status: statusSelected.status,
        },
      };

      const response = await axios.post(
        `${endPoint}/api/v1/private/devices/schedules/create`,
        request,
        config
      );

      console.log(response);

      navigation.navigate("ListSchedulesStackNavigator");

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Agendamento cadastrado"
              description="Agendamento cadastrado com sucesso"
              status="success"
            />
          );
        },
      });
    } catch (error) {
      console.log(error.response.data);
      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Erro ao enviar formulário"
              description="Não foi possível processar os dados enviados"
              status="danger"
            />
          );
        },
      });
    }

    setLoadingForm(false);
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
                bg="white"
              ></ScrollView>
            </View>
          </>
        ) : (
          <>
            <View style={{ flex: 1 }} bg="white">
              <Header data={userData} bg={"#ccc"} />
              <Loading visible={loadingFallback} />

              <View bg="gray.300" style={styles.headerBackContainer}>
                <View style={styles.headerBack}>
                  <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() =>
                      navigation.navigate("ListSchedulesStackNavigator")
                    }
                  >
                    <View>
                      <MaterialIcons
                        name="chevron-left"
                        size={20}
                        color={"black"}
                      />
                    </View>
                    <View>
                      <Text color={"black"}>Voltar</Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                {loading ? (
                  <>
                    <View style={styles.loadingContainer}>
                      <Spinner
                        accessibilityLabel="Loading..."
                        color="black"
                        size="lg"
                      />
                      <Text color={"black"}>Carregando...</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.formContainer}>
                      <View style={styles.titleContainer}>
                        <MaterialIcons
                          name="add-box"
                          size={15}
                          color={"black"}
                        />
                        <Text
                          color={"black"}
                          fontWeight={"bold"}
                          fontSize={14}
                          ml="2"
                        >
                          Criar novo agendamento
                        </Text>
                      </View>

                      <FormControl isRequired>
                        <FormControl.Label
                          _text={{ bold: true, color: "black" }}
                        >
                          Nome
                        </FormControl.Label>

                        <Input
                          height={12}
                          color={"black"}
                          placeholder="Informe o nome do agendamento"
                          onChangeText={(value) =>
                            setFormData({
                              ...formData,
                              name: value,
                            })
                          }
                        />
                      </FormControl>

                      <FormControl isRequired mt="5">
                        <FormControl.Label
                          _text={{ bold: true, color: "black" }}
                        >
                          Dispositivo
                        </FormControl.Label>

                        {deviceSelected ? (
                          <>
                            <View
                              style={{ display: "flex", flexDirection: "row" }}
                            >
                              <View
                                style={{
                                  width: "80%",
                                  borderRadius: 6,
                                  marginRight: 10,
                                }}
                                bg={"primary.700"}
                              >
                                <Text
                                  color={"white"}
                                  style={{ padding: 10 }}
                                  fontWeight={"bold"}
                                >
                                  {deviceSelected.name}
                                </Text>
                              </View>

                              <TouchableOpacity
                                style={{
                                  borderRadius: 6,
                                  width: "20%",
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  backgroundColor: "#b91c1c",
                                }}
                                bg={"danger.700"}
                                onPress={() => [
                                  setFeedback(false),
                                  setDeviceSelected(false),
                                  setFeedbackSelected(false),
                                ]}
                              >
                                <MaterialIcons
                                  name="close"
                                  size={25}
                                  color={"black"}
                                />
                              </TouchableOpacity>
                            </View>
                          </>
                        ) : (
                          <>
                            <HStack space={6}>
                              <View style={styles.checkContainer}>
                                {devices.map((row, index) => {
                                  return (
                                    <TouchableOpacity
                                      style={styles.checkboxContainer}
                                      key={index}
                                      onPress={() => setDeviceSelected(row)}
                                    >
                                      <Checkbox
                                        value={
                                          deviceSelected.id === row.id
                                            ? true
                                            : false
                                        }
                                        onValueChange={() =>
                                          setDeviceSelected(row)
                                        }
                                        style={styles.checkbox}
                                      />
                                      <Text
                                        style={styles.label}
                                        color={"black"}
                                      >
                                        {row.name}
                                      </Text>
                                    </TouchableOpacity>
                                  );
                                })}
                              </View>
                            </HStack>
                          </>
                        )}
                      </FormControl>

                      {feedback && feedback.length > 0 ? (
                        <>
                          <FormControl isRequired mt="5">
                            <FormControl.Label
                              _text={{ bold: true, color: "black" }}
                            >
                              Canal de comunicação
                            </FormControl.Label>
                            {feedbackSelected ? (
                              <>
                                <View
                                  style={{
                                    display: "flex",
                                    flexDirection: "row",
                                  }}
                                >
                                  <View
                                    style={{
                                      width: "80%",
                                      borderRadius: 6,
                                      marginRight: 10,
                                    }}
                                    bg={"primary.700"}
                                  >
                                    <Text
                                      color={"white"}
                                      style={{ padding: 10 }}
                                      fontWeight={"bold"}
                                    >
                                      {feedbackSelected.name}
                                    </Text>
                                  </View>

                                  <TouchableOpacity
                                    style={{
                                      borderRadius: 6,
                                      width: "20%",
                                      display: "flex",
                                      justifyContent: "center",
                                      alignItems: "center",
                                      backgroundColor: "#ccc",
                                    }}
                                    bg={"danger.700"}
                                    onPress={() => [setFeedbackSelected(false)]}
                                  >
                                    <MaterialIcons
                                      name="close"
                                      size={25}
                                      color={"black"}
                                    />
                                  </TouchableOpacity>
                                </View>
                              </>
                            ) : (
                              <>
                                <HStack space={6}>
                                  <View style={styles.checkContainer}>
                                    {feedback.map((row, index) => {
                                      return (
                                        <TouchableOpacity
                                          style={styles.checkboxContainer}
                                          key={index}
                                          onPress={() =>
                                            setFeedbackSelected(row)
                                          }
                                        >
                                          <Checkbox
                                            value={
                                              feedbackSelected.id === row.id
                                                ? true
                                                : false
                                            }
                                            onValueChange={() =>
                                              setFeedbackSelected(row)
                                            }
                                            style={styles.checkbox}
                                          />
                                          <Text
                                            style={styles.label}
                                            color={"black"}
                                          >
                                            {row.alias}
                                          </Text>
                                        </TouchableOpacity>
                                      );
                                    })}
                                  </View>
                                </HStack>
                              </>
                            )}
                          </FormControl>
                        </>
                      ) : (
                        <></>
                      )}

                      {feedbackSelected ? (
                        <>
                          <FormControl isRequired mt="5">
                            <FormControl.Label
                              _text={{ bold: true, color: "black" }}
                            >
                              Comando
                            </FormControl.Label>
                          </FormControl>
                          {status.map((row, index) => {
                            return (
                              <TouchableOpacity
                                style={styles.checkboxContainer}
                                key={index}
                                onPress={() => setStatusSelected(row)}
                              >
                                <Checkbox
                                  value={
                                    statusSelected &&
                                    statusSelected.label === row.label
                                      ? true
                                      : false
                                  }
                                  onValueChange={() => setStatusSelected(row)}
                                  style={styles.checkbox}
                                />
                                <Text style={styles.label} color={"black"}>
                                  {row.label}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </>
                      ) : (
                        <></>
                      )}

                      <FormControl isRequired mt="5">
                        <FormControl.Label
                          _text={{ bold: true, color: "black" }}
                        >
                          Dias da semana
                        </FormControl.Label>

                        {week.map((row, index) => {
                          return (
                            <TouchableOpacity
                              style={styles.checkboxContainer}
                              key={index}
                              onPress={() => toogleWeek(row)}
                            >
                              <Checkbox
                                value={
                                  weekSelected.find((e) => e === row.value)
                                    ? true
                                    : false
                                }
                                onValueChange={() => toogleWeek(row)}
                                style={styles.checkbox}
                              />
                              <Text style={styles.label} color={"black"}>
                                {row.name}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </FormControl>

                      <FormControl isRequired mt="5">
                        <FormControl.Label
                          _text={{ bold: true, color: "black" }}
                        >
                          Horário
                        </FormControl.Label>

                        <Input
                          height={12}
                          color={"black"}
                          placeholder="00:00"
                          {...maskedInputProps}
                          keyboardType={
                            Platform.OS === "ios" ? "number-pad" : "numeric"
                          }
                        />
                      </FormControl>

                      <View style={styles.buttonContainer}>
                        <Button
                          mt="5"
                          mb="5"
                          colorScheme="red"
                          leftIcon={
                            !loadingForm ? (
                              <MaterialIcons
                                name={"add-circle"}
                                size={20}
                                color="white"
                              />
                            ) : (
                              false
                            )
                          }
                          onPress={() => submitSchedule()}
                        >
                          {loadingForm ? (
                            <Spinner
                              color="white"
                              accessibilityLabel="Loading posts"
                              size="sm"
                            />
                          ) : (
                            <> Criar agendamento </>
                          )}
                        </Button>
                      </View>
                    </View>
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
  formContainer: {
    marginTop: 20,
    marginLeft: 20,
    marginRight: 20,
  },

  titleContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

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

  headerBackContainer: {
    height: 40,
    disabled: "flex",
    flexDirection: "row",
  },

  headerBack: {
    width: "20%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
  },

  backBtn: {
    alignItems: "center",
    display: "flex",
    flexDirection: "row",
  },

  checkContainer: {
    display: "flex",
  },

  checkboxContainer: {
    flexDirection: "row",
    width: "100%",
  },

  checkbox: {
    alignSelf: "center",
  },
  label: {
    margin: 8,
  },
});
