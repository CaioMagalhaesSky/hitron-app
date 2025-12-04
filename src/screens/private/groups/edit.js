import React, { useEffect, useState } from "react";
import {
  Image,
  LogBox,
  Platform,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  Button,
  Pressable,
  Box,
  Avatar,
  VStack,
  FormControl,
  Input,
  Select,
  CheckIcon,
  HStack,
  useToast,
} from "native-base";
import axios from "axios";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMaskedInputProps } from "react-native-mask-input";

LogBox.ignoreLogs([
  "We can not support a function callback. See Github Issues for details https://github.com/adobe/react-spectrum/issues/2320",
]);

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import { DefaultToast } from "../../../components/CustomToast";
import Checkbox from "expo-checkbox";

export default function New(props) {
  const toast = useToast();
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingForm, setLoadingForm] = useState(false);
  const [token, setToken] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [ambients, setAmbients] = useState([]);
  const [formData, setData] = useState({});
  const [ambientesSelected, setAmbientesSelected] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [contactsSelected, setContactsSelected] = useState([]);
  const [initTime, setInitTime] = useState(false);
  const [endTime, setEndTime] = useState(false);

  const [week] = useState([
    { value: "Sunday", label: "Domingo" },
    { value: "Monday", label: "Segunda" },
    { value: "Tuesday", label: "Terça" },
    { value: "Wednesday", label: "Quarta" },
    { value: "Thursday", label: "Quinta" },
    { value: "Friday", label: "Sexta" },
    { value: "Saturday", label: "Sábado" },
  ]);

  const [weekSelected, setWeekSelected] = useState([]);

  const maskedInputProps = useMaskedInputProps({
    value: initTime,
    onChangeText: setInitTime,
    mask: [/[0-9]/, /[0-9]/, ":", /[0-9]/, /[0-9]/],
  });

  const maskedInputProps2 = useMaskedInputProps({
    value: endTime,
    onChangeText: setEndTime,
    mask: [/[0-9]/, /[0-9]/, ":", /[0-9]/, /[0-9]/],
  });

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
      setLoading(false);
      setAmbientesSelected([]);
      setLoadingForm(false);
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
      getAmbientType();
      getAmbientData();
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        //reset form
        getAmbientType();
        getAmbientData();
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const getAmbientData = async () => {
    setLoadingData(true);

    const ambientId = JSON.parse(await getData("@onlyonehitron-app-cache"));

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get(
        `${endPoint}/api/v1/private/groups/show/${ambientId.id}`,
        config
      );

      setData({
        ...formData,
        name: response.data.name,
      });

      setInitTime(response.data.configuration.rules.days[0].hour[0]);
      setEndTime(response.data.configuration.rules.days[0].hour[1]);

      setContactsSelected(response.data.configuration.rules.users);
      setAmbientesSelected(response.data.ambient_id);

      let array_week = [];

      response.data.configuration.rules.days.map((row) => {
        array_week.push(row.day);
      });

      setWeekSelected(array_week);
    } catch (error) {
      console.log(error.response);
    }
  };

  const getAmbientType = async () => {
    setLoadingData(true);
    setLoading(true);

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get(
        endPoint + "/api/v1/private/ambients/list",
        config
      );

      setAmbients(response.data);
      setRequestError(false);
    } catch (error) {
      setRequestError(true);
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get(
        endPoint + "/api/v1/private/contacts/list",
        config
      );

      setContacts(response.data);
      setRequestError(false);
    } catch (error) {
      setRequestError(true);
    }

    setLoadingData(false);
  };

  const validate = () => {
    if (formData.name === undefined) {
      return false;
    } else if (formData.name.length < 3) {
      return false;
    }

    if (!ambientesSelected) {
      return false;
    }

    if (!contactsSelected) {
      return false;
    }

    if (!initTime) {
      return false;
    }

    if (!endTime) {
      return false;
    }

    if (weekSelected.length === 0) {
      return false;
    }

    return true;
  };

  const onSubmit = () => {
    validate()
      ? submitForm()
      : toast.show({
          render: () => {
            return (
              <DefaultToast
                title="Erro ao enviar formulário"
                description="Verifique os campos e tente novamente"
                status="danger"
              />
            );
          },
        });
  };

  const submitForm = async () => {
    setLoadingForm(true);

    let days_array = [];

    weekSelected.map((row) => {
      days_array.push({
        day: row,
        hour: [initTime, endTime],
      });
    });

    const request = {
      name: formData.name,
      ambient_id: ambientesSelected,
      configuration: {
        rules: {
          users: contactsSelected,
          days: days_array,
        },
      },
    };

    const ambientId = JSON.parse(await getData("@onlyonehitron-app-cache"));

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.post(
        endPoint + `/api/v1/private/groups/update-group/${ambientId.id}`,
        request,
        config
      );

      navigation.navigate("GroupsStackNavigator");

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Grupo editado"
              description="Grupo editado com sucesso"
              status="success"
            />
          );
        },
      });
    } catch (error) {
      setLoadingForm(false);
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

  const toogleAmbientBox = async (row) => {
    setAmbientesSelected(row.id);
  };

  const toogleContacts = async (row) => {
    if (contactsSelected.find((e) => e === row.to.id)) {
      setContactsSelected(
        contactsSelected.filter(function (e) {
          return e !== row.to.id;
        })
      );
    } else {
      setContactsSelected([...contactsSelected, row.to.id]);
    }
  };

  const toogleDay = async (row) => {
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
              <Header data={userData} bg={"#ccc"} />

              <View bg="gray.300" style={styles.headerBackContainer}>
                <View style={styles.headerBack}>
                  <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation.navigate("GroupsStackNavigator")}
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
                {loadingData ? (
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
                        <View style={styles.noDataCard} bg={"gray.700"}>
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
                        <View style={styles.formContainer}>
                          <View style={styles.titleContainer}>
                            <MaterialIcons
                              name="add-to-photos"
                              size={15}
                              color={"black"}
                            />
                            <Text
                              color={"black"}
                              fontWeight={"bold"}
                              fontSize={14}
                              ml="2"
                            >
                              Editar grupo
                            </Text>
                          </View>

                          <VStack width="100%">
                            <FormControl isRequired>
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Nome
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"black"}
                                placeholder="Informe o nome que será exibido no ambiente"
                                value={formData.name}
                                onChangeText={(value) =>
                                  setData({
                                    ...formData,
                                    name: value,
                                  })
                                }
                              />
                            </FormControl>

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Ambiente
                              </FormControl.Label>

                              <HStack space={6}>
                                <View style={styles.checkContainer}>
                                  {ambients.map((row, index) => {
                                    return (
                                      <TouchableOpacity
                                        style={styles.checkboxContainer}
                                        key={index}
                                        onPress={() => toogleAmbientBox(row)}
                                      >
                                        <Checkbox
                                          value={
                                            ambientesSelected === row.id
                                              ? true
                                              : false
                                          }
                                          onValueChange={() =>
                                            toogleAmbientBox(row)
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
                            </FormControl>

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Contatos
                              </FormControl.Label>

                              <HStack space={6}>
                                <View style={styles.checkContainer}>
                                  {contacts.map((row, index) => {
                                    return (
                                      <TouchableOpacity
                                        style={styles.checkboxContainer}
                                        key={index}
                                        onPress={() => toogleContacts(row)}
                                      >
                                        <Checkbox
                                          value={
                                            contactsSelected.find(
                                              (e) => e === row.to.id
                                            )
                                              ? true
                                              : false
                                          }
                                          onValueChange={() =>
                                            toogleContacts(row)
                                          }
                                          style={styles.checkbox}
                                        />
                                        <Text
                                          style={styles.label}
                                          color={"black"}
                                        >
                                          {row.to.name}{" "}
                                          <Text style={{ fontSize: 10 }}>
                                            ({row.to.email})
                                          </Text>
                                        </Text>
                                      </TouchableOpacity>
                                    );
                                  })}
                                </View>
                              </HStack>
                            </FormControl>

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Dias
                              </FormControl.Label>

                              <HStack space={6}>
                                <View style={styles.checkContainer}>
                                  {week.map((row, index) => {
                                    return (
                                      <TouchableOpacity
                                        style={styles.checkboxContainer}
                                        key={index}
                                        onPress={() => toogleDay(row)}
                                      >
                                        <Checkbox
                                          value={
                                            weekSelected.find(
                                              (e) => e === row.value
                                            )
                                              ? true
                                              : false
                                          }
                                          onValueChange={() => toogleDay(row)}
                                          style={styles.checkbox}
                                        />
                                        <Text
                                          style={styles.label}
                                          color={"black"}
                                        >
                                          {row.label}
                                        </Text>
                                      </TouchableOpacity>
                                    );
                                  })}
                                </View>
                              </HStack>
                            </FormControl>

                            <View
                              style={{ display: "flex", flexDirection: "row" }}
                            >
                              <View style={{ width: "50%", margin: 5 }}>
                                <FormControl mt="5">
                                  <FormControl.Label
                                    _text={{ bold: true, color: "black" }}
                                  >
                                    Início
                                  </FormControl.Label>

                                  <Input
                                    height={12}
                                    color={"black"}
                                    placeholder="00:00"
                                    {...maskedInputProps}
                                    keyboardType={
                                      Platform.OS === "ios"
                                        ? "number-pad"
                                        : "numeric"
                                    }
                                  />
                                </FormControl>
                              </View>
                              <View style={{ width: "50%", margin: 5 }}>
                                <FormControl mt="5">
                                  <FormControl.Label
                                    _text={{ bold: true, color: "black" }}
                                  >
                                    Término
                                  </FormControl.Label>

                                  <Input
                                    height={12}
                                    color={"black"}
                                    placeholder="00:00"
                                    {...maskedInputProps2}
                                    keyboardType={
                                      Platform.OS === "ios"
                                        ? "number-pad"
                                        : "numeric"
                                    }
                                  />
                                </FormControl>
                              </View>
                            </View>

                            <Button
                              disabled={loadingForm}
                              onPress={onSubmit}
                              mt="5"
                              colorScheme="red"
                              mb="5"
                            >
                              {loadingForm ? (
                                <Spinner
                                  color="white"
                                  accessibilityLabel="Loading posts"
                                  size="sm"
                                />
                              ) : (
                                <> Editar grupo </>
                              )}
                            </Button>
                          </VStack>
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

  buttonContainer: {
    marginTop: 10,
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
