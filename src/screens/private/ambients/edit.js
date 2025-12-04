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

LogBox.ignoreLogs([
  "We can not support a function callback. See Github Issues for details https://github.com/adobe/react-spectrum/issues/2320",
]);

import Header from "../../../components/Header";
import { getData } from "../../../functions/Storage";
import { endPoint } from "../../../constants/default";
import Bug from "../../../assets/images/bug.png";
import { DefaultToast } from "../../../components/CustomToast";
import Checkbox from "expo-checkbox";

export default function Edit(props) {
  const toast = useToast();
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [loadingForm, setLoadingForm] = useState(false);
  const [token, setToken] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [ambientType, setAmbientType] = useState([]);
  const [devices, setDevices] = useState([]);
  const [formData, setData] = useState({});
  const [devicesSelected, setDevicesSelected] = useState([]);

  useEffect(() => {
    async function fetchData() {
      setUserData(JSON.parse(await getData("@onlyonehitron-userdata")));
      setLoading(false);
      setDevicesSelected([]);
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
        `${endPoint}/api/v1/private/ambients/show/${ambientId.id}`,
        config
      );

      let array_devices = [];
      response.data.devices.map((row) => {
        if (row.deleted_at === null) {
          array_devices.push(row.device.id);
        }
      });
      setDevicesSelected(array_devices);

      setData({
        ...formData,
        name: response.data.name,
        ambient_type_id: response.data.ambient_type_id,
      });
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
        endPoint + "/api/v1/private/ambients/type/list",
        config
      );
      setAmbientType(response.data);
      setRequestError(false);
    } catch (error) {
      setRequestError(true);
    }

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get(
        endPoint + "/api/v1/private/devices/list",
        config
      );

      setDevices(response.data);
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

    if (formData.ambient_type_id === undefined) {
      return false;
    }

    if (devicesSelected === 0) {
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
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const ambientId = JSON.parse(await getData("@onlyonehitron-app-cache"));

      const request = {
        name: formData.name,
        ambient_type_id: formData.ambient_type_id,
        devices: devicesSelected,
        configuration: {
          icon: "home-filled",
        },
      };

      await axios.post(
        endPoint + `/api/v1/private/ambients/update/${ambientId.id}`,
        request,
        config
      );

      navigation.navigate("AmbientStackNavigator");

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Ambiente atualizado"
              description="Ambiente atualizado com sucesso"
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

  const toogleDeviceBox = async (row) => {
    if (devicesSelected.find((e) => e === row.id)) {
      setDevicesSelected(
        devicesSelected.filter(function (e) {
          return e !== row.id;
        })
      );
    } else {
      setDevicesSelected([...devicesSelected, row.id]);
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
                    onPress={() => navigation.navigate("AmbientStackNavigator")}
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
                              Editar ambiente
                            </Text>
                          </View>

                          <VStack width="100%">
                            <FormControl isRequired>
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Nome do ambiente
                              </FormControl.Label>

                              <Input
                                value={formData.name}
                                height={12}
                                color={"black"}
                                placeholder="Informe o nome que será exibido no ambiente"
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
                                Tipo do ambiente
                              </FormControl.Label>

                              <Box>
                                <Select
                                  defaultValue={formData.ambient_type_id}
                                  height={12}
                                  accessibilityLabel="Informe o tipo do ambiente"
                                  placeholder="Informe um tipo"
                                  _selectedItem={{
                                    bg: "green.600",
                                    endIcon: <CheckIcon size="5" />,
                                  }}
                                  mt={1}
                                  onValueChange={(itemValue) =>
                                    setData({
                                      ...formData,
                                      ambient_type_id: itemValue
                                        ? itemValue
                                        : [],
                                    })
                                  }
                                  color={"black"}
                                >
                                  {ambientType.map((row, index) => {
                                    return (
                                      <Select.Item
                                        key={index}
                                        label={row.name}
                                        value={row.id}
                                      />
                                    );
                                  })}
                                </Select>
                              </Box>
                            </FormControl>

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Dispositivos
                              </FormControl.Label>

                              <HStack space={6}>
                                <View style={styles.checkContainer}>
                                  {devices.map((row, index) => {
                                    return (
                                      <TouchableOpacity
                                        style={styles.checkboxContainer}
                                        key={index}
                                        onPress={() => toogleDeviceBox(row)}
                                      >
                                        <Checkbox
                                          value={
                                            devicesSelected.find(
                                              (e) => e === row.id
                                            )
                                              ? true
                                              : false
                                          }
                                          onValueChange={() =>
                                            toogleDeviceBox(row)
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
                                <> Atualizar ambiente </>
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
