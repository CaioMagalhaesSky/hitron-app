import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  VStack,
  FormControl,
  Input,
  Button,
  Select,
  Box,
  CheckIcon,
  useToast,
} from "native-base";
import Header from "../../../../components/Header";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { Image, Platform, StyleSheet, TouchableOpacity } from "react-native";

import { getData } from "../../../../functions/Storage";
import { endPoint } from "../../../../constants/default";
import Bug from "../../../../assets/images/bug.png";
import { DefaultToast } from "../../../../components/CustomToast";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditDeviceForm(props) {
  const toast = useToast();
  const navigation = useNavigation();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [token, setToken] = useState(false);
  const [deviceType, setDeviceType] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [formData, setData] = useState({});
  const [loadingForm, setLoadingForm] = useState(false);
  const [deviceId, setDeviceId] = useState(false);
  const [deviceData, setDeviceData] = useState(false);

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

  useEffect(() => {
    async function fetchData() {
      setToken(await getData("@onlyonehitron-token"));
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (token) {
      //load params
      // startForm()
      getDeviceId();
    }
  }, [token]);

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      if (token) {
        //reload params
        setLoadingForm(false);
      }
    });
    return checkScreen;
  }, [navigation, token]);

  const getDeviceId = async () => {
    const cache = JSON.parse(await getData("@onlyonehitron-app-cache"));
    setDeviceId(cache.id);
  };

  useEffect(() => {
    if (deviceId) {
      getDeviceData();
    }
  }, [deviceId]);

  const getDeviceData = async () => {
    setLoadingData(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + "/api/v1/private/devices/type/list",
        config
      );

      setDeviceType(response.data);
      setRequestError(false);
    } catch (error) {
      setRequestError(true);
    }

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      const response = await axios.get(
        endPoint + `/api/v1/private/devices/show/${deviceId}`,
        config
      );
      setDeviceData(response.data);
      setRequestError(false);

      setData({
        ...formData,
        name: response.data.name,
        device_type_id: response.data.device_type.id,
      });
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

    if (formData.device_type_id === undefined) {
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

      await axios.post(
        endPoint + `/api/v1/private/devices/edit/${deviceId}`,
        formData,
        config
      );

      navigation.navigate("BottomDevices");

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Dispositivo atualizado"
              description="Dispositivo atualizado com sucesso"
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
        {loading ? (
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
                    onPress={() => navigation.navigate("BottomDevices")}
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

              <ScrollView
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
                bg="white"
              >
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
                              name="devices"
                              size={15}
                              color={"black"}
                            />
                            <Text
                              color={"black"}
                              fontWeight={"bold"}
                              fontSize={14}
                              ml="2"
                            >
                              Editar dispositivo
                            </Text>
                          </View>

                          <VStack width="100%">
                            <FormControl isRequired>
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Name do dispositivo
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"black"}
                                placeholder="Informe o nome que será exibido no dispositivo"
                                value={deviceData.name}
                                onChangeText={(value) =>
                                  setData({
                                    ...formData,
                                    name: deviceData.name
                                      ? deviceData.name
                                      : value,
                                  })
                                }
                              />
                            </FormControl>

                            <FormControl isRequired mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Tipo de dispositivo
                              </FormControl.Label>

                              <Box>
                                <Select
                                  height={12}
                                  accessibilityLabel="Informe um tipo"
                                  placeholder="Informe um tipo"
                                  _selectedItem={{
                                    bg: "green.600",
                                    endIcon: <CheckIcon size="5" />,
                                  }}
                                  mt={1}
                                  onValueChange={(itemValue) =>
                                    setData({
                                      ...formData,
                                      device_type_id: itemValue,
                                    })
                                  }
                                  color={"black"}
                                  defaultValue={deviceData.device_type.id}
                                >
                                  {deviceType.map((row, index) => {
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

                            <FormControl mt="2">
                              <FormControl.Label
                                _text={{ bold: true, color: "black" }}
                              >
                                Mac address
                              </FormControl.Label>

                              <Input
                                height={12}
                                color={"gray"}
                                placeholder="00:00:00:00:00:00"
                                value={deviceData.mac_address}
                                disabled={true}
                                _readOnly={true}
                              />
                            </FormControl>

                            <Button
                              disabled={loadingForm}
                              onPress={onSubmit}
                              mt="5"
                              colorScheme="red"
                            >
                              {loadingForm ? (
                                <Spinner
                                  color="white"
                                  accessibilityLabel="Loading posts"
                                  size="sm"
                                />
                              ) : (
                                <> Atualizar dispositivo </>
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
});
