import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Modal } from "react-native";
import {
  View,
  Text,
  ScrollView,
  Spinner,
  Popover,
  Pressable,
  Button,
  useToast,
  Box,
  Avatar,
  HStack,
  Switch,
  VStack,
  FormControl,
  Input,
} from "native-base";
import axios from "axios";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import CircularProgress from "react-native-circular-progress-indicator";
import { useNavigation } from "@react-navigation/native";
import HorizontalScrollMenu from "@nyashanziramasanga/react-native-horizontal-scroll-menu/src";
import { SafeAreaView } from "react-native-safe-area-context";
import ProgressBar from "react-native-progress/Bar";

import Header from "../../../../components/Header";
import { deleteData, getData, storeData } from "../../../../functions/Storage";
import { endPoint } from "../../../../constants/default";
import { TouchableOpacity } from "react-native-gesture-handler";
import { Feedback } from "./feedback";
import Loading from "../../../../components/Loading";
import { DefaultToast } from "../../../../components/CustomToast";

export default function AmbientDashboard(props) {
  const navigation = useNavigation();

  const [loadingFormConfiguration, setLoadingFormConfiguration] =
    useState(false);
  const [onPercentage1, setOnPercentage1] = useState(null);
  const [offPercentage1, setOffPercentage1] = useState(null);
  const [onPercentage2, setOnPercentage2] = useState(null);
  const [offPercentage2, setOffPercentage2] = useState(null);
  const [extravasaoOnPercentage1, setExtravasaoOnPercentage1] = useState(null);
  const [criticoOnPercentage1, setCriticoOnPercentage1] = useState(null);
  const [extravasaoOnPercentage2, setExtravasaoOnPercentage2] = useState(null);
  const [criticoOnPercentage2, setCriticoOnPercentage2] = useState(null);

  const [dev, setDev] = useState(null);

  const [userData, setUserData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(false);
  const [position, setPosition] = useState("auto");
  const [isOpen, setIsOpen] = useState(false);

  const [ambientName, setAmbientName] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);
  const [navigationTabs, setNavigationTabs] = useState([]);
  const [navigationSelected, setNavigationSelected] = useState(0);

  const [originalFeedback, setOriginalFeedback] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [intervalId, setIntervalId] = useState(false);
  const [fallbackVisible, setFallbackVisible] = useState(false);

  const [modalReports, setModalReports] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);
  const [page, setPage] = useState(false);
  const [device, setDevice] = useState(false);
  const [feedbackRow, setFeedBackRow] = useState(false);
  const [groupedData, setGroupedData] = useState(false);
  const [data, setData] = useState(false);
  const [reportList, setReportList] = useState([]);
  const [blockFeedback, setBlockFeedback] = useState(false);
  const [modalConfigNotification, setModalConfigNotification] = useState(false);
  const [modalConfig, setModalConfig] = useState(false);

  const [configNotification, setConfigNotification] = useState(false);
  const [notificationOn, setNotificationOn] = useState(true);
  const [notificationOff, setNotificationOff] = useState(true);
  const [createNotificationConfig, setCreateNotificationConfig] =
    useState(false);
  const [createNotification2Config, setCreateNotification2Config] =
    useState(false);

  const toast = useToast();

  const loadReports = async (page, device, feedback, data) => {
    if (blockFeedback) {
    } else {
      setPage(page);
      setDevice(device);
      setFeedBackRow(feedback);
      setData(data);

      setLoadingReports(true);

      try {
        const response = await axios.get(
          endPoint +
            `/api/v1/private/devices/notifications/list/${device}?device_feedback_id=${feedback}&limit=10&page=${page}&limit=20`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setReportList((old) => [...old, ...response.data.data]);

        if (!response.data.next_page_url) {
          setBlockFeedback(true);
        }
      } catch (error) {
        console.log(error.response);
      }

      setLoadingReports(false);
    }
  };

  const loadMore = () => {
    loadReports(page + 1, device, feedback, data);
  };

  const sendCommand = async (command, device) => {
    setFallbackVisible(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.post(
        endPoint + "/api/v1/module/command",
        {
          device: device,
          command: command,
        },
        config
      );

      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Comando enviado"
              description={`Comando enviado`}
              status="success"
            />
          );
        },
      });
    } catch (error) {
      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Comando não enviado"
              description={`O comando não pode ser enviado para o servidor`}
              status="danger"
            />
          );
        },
      });
    }
    setFallbackVisible(false);
  };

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

  const getFeedback = async (loading, t, id) => {
    loading ? setLoadingItems(true) : false;

    try {
      const config = {
        headers: { Authorization: `Bearer ${t}` },
      };

      const response = await axios.get(
        endPoint + `/api/v1/private/ambients/get/${id}`,
        config
      );
      const array_feedback = [];
      const array_feedback_type = ["Todos"];

      response.data?.map((row) => {
        row.devices.map((r) => {
          if (r?.device?.conf) {
            if (!onPercentage1) {
              setOnPercentage1(r?.device?.conf.onPercentage1);
            }
            if (!onPercentage2) {
              setOnPercentage2(r?.device?.conf.onPercentage2);
            }
            if (!offPercentage1) {
              setOffPercentage1(r?.device?.conf.offPercentage1);
            }
            if (!offPercentage2) {
              setOffPercentage2(r?.device?.conf.offPercentage2);
            }
            if (!criticoOnPercentage1) {
              setCriticoOnPercentage1(r?.device?.conf.criticoOnPercentage1);
            }
            if (!criticoOnPercentage2) {
              setCriticoOnPercentage2(r?.device?.conf.criticoOnPercentage2);
            }
            if (!extravasaoOnPercentage1) {
              setExtravasaoOnPercentage1(
                r?.device?.conf.extravasaoOnPercentage1
              );
            }
            if (!extravasaoOnPercentage2) {
              setExtravasaoOnPercentage2(
                r?.device?.conf.extravasaoOnPercentage2
              );
            }
          }

          r.device.feedback.map((feed) => {
            array_feedback.push(feed);
            array_feedback_type.push(feed.type);
          });
        });
      });

      setOriginalFeedback(array_feedback);

      if (loading) {
        const feedback_type = [...new Set(array_feedback_type)];

        if (feedback_type) {
          createHeaderTab(feedback_type);
        }

        setFeedback(array_feedback);
        setGroupedData(
          array_feedback.reduce((acc, obj) => {
            const key = obj.device;
            if (!acc[key]) {
              acc[key] = [];
            }
            acc[key].push(obj);
            return acc;
          }, {})
        );
      } else {
        if (JSON.parse(await getData("@onlyonehitron-tab"))) {
          const tab = JSON.parse(await getData("@onlyonehitron-tab"));
          if (tab) {
            const filteredArray = array_feedback.filter(
              (r) => r.type == tab.name
            );
            setFeedback(tab.id === 0 ? array_feedback : filteredArray);
            setGroupedData(
              array_feedback.reduce((acc, obj) => {
                const key = obj.device;
                if (!acc[key]) {
                  acc[key] = [];
                }
                acc[key].push(obj);
                return acc;
              }, {})
            );
          }
        } else {
          setFeedback(array_feedback);
          setGroupedData(
            array_feedback.reduce((acc, obj) => {
              const key = obj.device;
              if (!acc[key]) {
                acc[key] = [];
              }
              acc[key].push(obj);
              return acc;
            }, {})
          );
        }
      }
    } catch (error) {
      // console.log(error.response)
    }

    loading ? setLoadingItems(false) : false;
  };

  const createHeaderTab = (types) => {
    const header = [];

    types.map((row, index) => {
      header.push({
        id: index,
        name: row,
      });
    });

    setNavigationTabs(header);
  };

  useEffect(() => {
    const checkScreen = navigation.addListener("focus", () => {
      checkAmbient();
    });
    return checkScreen;
  }, [navigation]);

  const checkAmbient = async () => {
    const cache = JSON.parse(await getData("@onlyonehitron-app-cache"));
    const token = await getData("@onlyonehitron-token");
    setAmbientName(cache.name);
    getFeedback(true, token, cache.id);
  };

  const selectNavigationHeader = async (e) => {
    await storeData("@onlyonehitron-tab", JSON.stringify(e));
    setNavigationSelected(e.id);
    const filteredArray = originalFeedback.filter((r) => r.type == e.name);
    setFeedback(e.id === 0 ? originalFeedback : filteredArray);
  };

  useEffect(() => {
    const openScreen = navigation.addListener("focus", () => {
      const fetchData = async () => {
        const token = await getData("@onlyonehitron-token");
        const cache = JSON.parse(await getData("@onlyonehitron-app-cache"));

        var id = setInterval(() => {
          getFeedback(false, token, cache.id);
        }, 8000);

        setIntervalId(id);

        navigation.addListener("blur", () => {
          clearInterval(id);
        });
      };
      fetchData().catch(console.error);
    });
    return openScreen;
  }, [navigation, navigationSelected]);

  const goBack = async () => {
    await deleteData("@onlyonehitron-tab");
    setFeedback([]);
    navigation.navigate("Home");
  };

  const RenderIcon = (value_type, row) => {
    let status = null;

    if (row.configuration.status) {
      status = row.configuration.status.find((obj) => {
        return obj.value === parseInt(row.value);
      });
    }

    switch (value_type) {
      default:
        if (row.error) {
          return (
            <View style={styles.iconContainer}>
              <MaterialIcons name={"cancel"} size={45} color={"#ef4444"} />
            </View>
          );
        } else {
          if (row.status && row.configuration.status) {
            let custom_status = row.configuration.status.find(
              (e) => e.value === row.status
            );

            if (custom_status) {
              status.color = custom_status.color;
              status.name = custom_status.name;
            }
          }

          if (status && status.color && status.name) {
            return (
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                  name={
                    row.configuration.icon ? row?.configuration?.icon : "help"
                  }
                  size={45}
                  color={status.color ? status.color : "#ccc"}
                />
              </View>
            );
          } else {
            <View style={styles.iconContainer}>
              <MaterialIcons
                name={
                  row.configuration.icon ? row?.configuration?.icon : "help"
                }
                size={50}
                color={
                  row.configuration.color ? row?.configuration?.color : "#ccc"
                }
              />
            </View>;
          }
        }
        break;
    }
  };

  useEffect(() => {
    if (configNotification) {
      getFeedbackNotificationConfig();
    }
  }, [configNotification]);

  const getFeedbackNotificationConfig = async () => {
    try {
      const response = await axios.get(
        endPoint +
          `/api/v1/private/devices/notifications/show-configuration/${configNotification.device}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (
        response.data.filter(
          (e) =>
            e.configuration.device_feedback_id === configNotification.feedback
        )
      ) {
        let config = response.data.filter(
          (e) =>
            e.configuration.device_feedback_id === configNotification.feedback
        );

        if (config.length === 0) {
          setNotificationOn(true);
          setNotificationOff(true);
        } else {
          let isOn = config.find(
            (e) => e.configuration.notifications.status === 1
          );

          if (isOn) {
            if (isOn.configuration.notifications.notification === "enabled") {
              setNotificationOn(true);
            } else {
              setNotificationOn(false);
            }
          }

          let isOff = config.find(
            (e) => e.configuration.notifications.status === 0
          );
          if (isOff) {
            if (isOff.configuration.notifications.notification === "enabled") {
              setNotificationOff(true);
            } else {
              setNotificationOff(false);
            }
          }
        }
      } else {
        setNotificationOn(true);
        setNotificationOff(true);
      }
    } catch (error) {
      // console.log(error)
    }
  };

  const isCloseToBottom = ({
    layoutMeasurement,
    contentOffset,
    contentSize,
  }) => {
    const paddingToBottom = 20;
    return (
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom
    );
  };

  useEffect(() => {
    if (createNotificationConfig) {
      async function fetchData() {
        try {
          await axios.post(
            endPoint +
              `/api/v1/private/devices/notifications/create-configuration/${configNotification.device}`,
            {
              configuration: {
                device_feedback_id: configNotification.feedback,
                notifications: {
                  status: 1,
                  notification: notificationOn ? "enabled" : "disabled",
                },
              },
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
        } catch (error) {
          // console.log(error.response)
        }
      }
      fetchData();
    }
  }, [notificationOn, createNotificationConfig]);

  useEffect(() => {
    if (createNotification2Config) {
      async function fetchData() {
        try {
          await axios.post(
            endPoint +
              `/api/v1/private/devices/notifications/create-configuration/${configNotification.device}`,
            {
              configuration: {
                device_feedback_id: configNotification.feedback,
                notifications: {
                  status: 0,
                  notification: notificationOff ? "enabled" : "disabled",
                },
              },
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
        } catch (error) {
          // console.log(error.response)
        }
      }

      fetchData();
    }
  }, [notificationOff, createNotification2Config]);

  const changeNotificationConfig = async (type, v) => {
    switch (type) {
      case "on device":
        setNotificationOn(v);
        setCreateNotificationConfig(true);
        break;

      case "off device":
        setNotificationOff(v);
        setCreateNotification2Config(true);
        break;

      default:
        break;
    }
  };

  const submitConfiguration = async () => {
    setLoadingFormConfiguration(true);

    try {
      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };

      await axios.post(
        endPoint + "/api/v1/private/devices/rules",
        {
          device: dev.device,
          onPercentage1: onPercentage1,
          offPercentage1: offPercentage1,
          onPercentage2: onPercentage2,
          offPercentage2: offPercentage2,
          extravasaoOnPercentage1: extravasaoOnPercentage1,
          extravasaoOnPercentage2: extravasaoOnPercentage2,
          criticoOnPercentage1: criticoOnPercentage1,
          criticoOnPercentage2: criticoOnPercentage2,
        },
        config
      );

      // console.log(response)

      setModalConfig(false);
      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Configuracoes criadas"
              description={`As informações foram salvas com sucesso`}
              status="success"
            />
          );
        },
      });
    } catch (error) {
      setModalConfig(false);
      toast.show({
        render: () => {
          return (
            <DefaultToast
              title="Erro"
              description={`Não foi possível salvar as configurações`}
              status="danger"
            />
          );
        },
      });
    }

    setLoadingFormConfiguration(false);
  };

  useEffect(() => {
    console.log(groupedData);
  }, [groupedData]);

  // const renderPortaoIluminacao = () => {
  //    for (const chave in groupedData) {
  //     if (groupedData.hasOwnProperty(chave)) {

  //       for (const dispositivo of groupedData[chave]) {
  //         if (dispositivo.type === "portão") {
  //           console.log("Detalhes do dispositivo:", dispositivo.name);
  //         }
  //       }

  //     }
  //   }
  // }

  const renderPortaoIluminacao = () => {
    const devicesToRender = [];

    for (const chave in groupedData) {
      if (groupedData.hasOwnProperty(chave)) {
        const dispositivosPortao = groupedData[chave].filter(
          (dispositivo) => dispositivo.type === "portão"
        );

        if (dispositivosPortao.length > 0) {
          devicesToRender.push(
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                marginTop: 10,
                backgroundColor: "#8c8c8c",
                borderRadius: 10,
                height: 140,
                gap: 10,
              }}
              key={chave}
            >
              {dispositivosPortao.map((dispositivo) => {
                let status = null;

                if (dispositivo.configuration.status) {
                  status = dispositivo.configuration.status.find((obj) => {
                    return obj.value === parseInt(dispositivo.value);
                  });
                }

                if (
                  dispositivo.value_type === "temperatura" ||
                  dispositivo.value_type === "controlador de nível"
                ) {
                } else {
                  if (dispositivo.status && dispositivo.configuration.status) {
                    let custom_status = dispositivo.configuration.status.find(
                      (e) => e.value === dispositivo.status
                    );

                    if (custom_status) {
                      status.color = custom_status.color;
                      status.name = custom_status.name;
                    }
                  }
                }

                return (
                  <View
                    key={dispositivo.id}
                    style={{
                      borderColor: "#dcdcdf",
                      backgroundColor: "#696969",
                      borderRadius: 10,
                      width: "47%",
                      height: 120,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text style={styles.itemName}>{dispositivo.name}</Text>

                    <View
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      {RenderIcon(
                        dispositivo.configuration.value_type,
                        dispositivo
                      )}
                    </View>

                    {status && status.name && status.color ? (
                      <Text
                        style={{
                          textAlign: "center",
                          fontSize: 11,
                          color: dispositivo.error
                            ? "#000000"
                            : status.color
                            ? status.color
                            : "#000000",
                        }}
                      >
                        {dispositivo.error
                          ? dispositivo.error_name
                          : status.name}
                      </Text>
                    ) : (
                      false
                    )}

                    <View
                      mt="2"
                      mb="1"
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Text color={"black"} fontSize={8}>
                        {dispositivo.updated_at}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        }
      }
    }

    return <View>{devicesToRender}</View>;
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
            <Header data={userData} />
            <ScrollView
              contentContainerStyle={{ flexGrow: 1 }}
              bg="white"
            ></ScrollView>
          </View>
        ) : (
          <>
            <Loading visible={fallbackVisible} />
            <View style={{ flex: 1 }}>
              <Header data={userData} bg={"#ccc"} />

              <View bg="gray.300" style={styles.headerBackContainer}>
                <View style={styles.headerBack}>
                  <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => goBack()}
                  >
                    <View>
                      <MaterialIcons
                        name="chevron-left"
                        size={20}
                        color={"black"}
                      />
                    </View>
                    <View>
                      <Text color={"black"} fontWeight={"bold"}>
                        Voltar
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
                <View style={styles.headerTitle}>
                  <Text color={"black"} fontWeight={"bold"} fontSize={13}>
                    {ambientName}
                  </Text>
                </View>
              </View>

              <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white">
                {loadingItems ? (
                  <View style={styles.loadingContainer}>
                    <Spinner
                      accessibilityLabel="Loading..."
                      color="#B62228"
                      size="lg"
                    />
                    <Text color={"white"}>Carregando...</Text>
                  </View>
                ) : (
                  <>
                    {navigationTabs.length > 2 ? (
                      <View bg="gray.700" style={{ height: 50 }}>
                        <HorizontalScrollMenu
                          items={navigationTabs}
                          onPress={(e) => selectNavigationHeader(e)}
                          selected={navigationSelected}
                          scrollAreaStyle={{ height: 50 }}
                          textStyle={{
                            textTransform: "capitalize",
                            color: "white",
                          }}
                        />
                      </View>
                    ) : (
                      <></>
                    )}

                    {feedback.find((e) => e.type === "painel") ? (
                      <>
                        <View style={styles.panelRowFlex}>
                          <View
                            style={{
                              width: "100%",
                              height: 25,
                              marginTop: 10,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Text color={"white"} fontWeight={"bold"}>
                              Painel
                            </Text>
                          </View>

                          {feedback.length > 0 &&
                            feedback.map((row, index) => {
                              let status = null;

                              if (row.configuration.status) {
                                status = row.configuration.status.find(
                                  (obj) => {
                                    return obj.value === parseInt(row.value);
                                  }
                                );
                              }

                              if (
                                row.value_type === "temperatura" ||
                                row.value_type === "controlador de nível"
                              ) {
                              } else {
                                if (row.status && row.configuration.status) {
                                  let custom_status =
                                    row.configuration.status.find(
                                      (e) => e.value === row.status
                                    );

                                  if (custom_status) {
                                    status.color = custom_status.color;
                                    status.name = custom_status.name;
                                  }
                                }
                              }

                              if (row.configuration.visible) {
                                if (
                                  row.type === "painel" &&
                                  row.configuration.visible
                                ) {
                                  return (
                                    <View key={index} style={styles.panelItem}>
                                      <Popover
                                        placement={
                                          position === "auto"
                                            ? undefined
                                            : position
                                        }
                                        trigger={(triggerProps) => {
                                          return (
                                            <Pressable
                                              // h='32'
                                              bg="gray.600"
                                              // borderColor="muted.800"
                                              rounded="8"
                                              shadow={3}
                                              style={
                                                row.configuration.command
                                                  ? {
                                                      borderWidth: 2,
                                                      borderColor: "#06b6d4",
                                                    }
                                                  : {
                                                      borderWidth: 1,
                                                      borderColor: "#404040",
                                                    }
                                              }
                                              {...triggerProps}
                                              onPressIn={() => [
                                                setReportList([]),
                                                setBlockFeedback(false),
                                                setConfigNotification(false),
                                              ]}
                                            >
                                              <Text style={styles.itemName}>
                                                {row.name}
                                              </Text>

                                              <View
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                {RenderIcon(
                                                  row.configuration.value_type,
                                                  row
                                                )}
                                              </View>

                                              {status &&
                                              status.name &&
                                              status.color ? (
                                                <Text
                                                  style={{
                                                    textAlign: "center",
                                                    fontSize: 11,
                                                    color: row.error
                                                      ? "#000000"
                                                      : status.color
                                                      ? status.color
                                                      : "#000000",
                                                  }}
                                                >
                                                  {row.error
                                                    ? row.error_name
                                                    : status.name}
                                                </Text>
                                              ) : (
                                                false
                                              )}

                                              <View
                                                mt="2"
                                                mb="1"
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <Text
                                                  color={"black"}
                                                  fontSize={8}
                                                >
                                                  {row.updated_at}
                                                </Text>
                                              </View>
                                            </Pressable>
                                          );
                                        }}
                                      >
                                        <Popover.Content w="56">
                                          <Popover.Arrow />
                                          <Popover.Body>
                                            {row.configuration.command ? (
                                              <Button
                                                colorScheme="green"
                                                mb="2"
                                                onPress={() => [
                                                  setIsOpen(false),
                                                  sendCommand(
                                                    row.function,
                                                    row.device
                                                  ),
                                                ]}
                                                leftIcon={
                                                  <MaterialIcons
                                                    name={"send"}
                                                    size={15}
                                                    color={"#fff"}
                                                  />
                                                }
                                              >
                                                Enviar comando
                                              </Button>
                                            ) : (
                                              <></>
                                            )}

                                            <Button
                                              colorScheme="teal"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalReports(true),
                                                loadReports(
                                                  1,
                                                  row.device,
                                                  row.id,
                                                  row
                                                ),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"report"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Relatórios
                                            </Button>

                                            <Button
                                              colorScheme="warning"
                                              mt="2"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalConfigNotification(
                                                  true
                                                ),
                                                setConfigNotification({
                                                  device: row.device,
                                                  feedback: row.id,
                                                }),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"notifications"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Notificações
                                            </Button>
                                          </Popover.Body>
                                        </Popover.Content>
                                      </Popover>
                                    </View>
                                  );
                                }
                              }
                            })}
                        </View>
                      </>
                    ) : (
                      <></>
                    )}

                    {feedback.find((e) => e.type === "alarme") ? (
                      <>
                        <View style={styles.panelRowFlex}>
                          <View
                            style={{
                              width: "100%",
                              height: 25,
                              marginTop: 10,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Text color={"black"} fontWeight={"bold"}>
                              Alarme
                            </Text>
                          </View>

                          <View
                            style={{
                              width: "100%",
                            }}
                          >
                            <View
                              style={{
                                display: "flex",
                                flexDirection: "row",
                                gap: 5,
                                width: "100%",
                                padding: 10,
                              }}
                            >
                              <View style={{ width: "49%" }}>
                                <TouchableOpacity
                                  style={{
                                    width: "100%",
                                    height: 40,
                                    backgroundColor: "#1fd161",
                                    borderRadius: 5,
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  <Text color={"white"} fontWeight={"bold"}>
                                    Arma total
                                  </Text>
                                </TouchableOpacity>
                              </View>

                              <View style={{ width: "49%" }}>
                                <TouchableOpacity
                                  style={{
                                    width: "100%",
                                    height: 40,
                                    backgroundColor: "#1f6fd1",
                                    borderRadius: 5,
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                  }}
                                >
                                  <Text color={"white"} fontWeight={"bold"}>
                                    Desarma total
                                  </Text>
                                </TouchableOpacity>
                              </View>
                            </View>
                          </View>

                          {feedback.length > 0 &&
                            feedback.map((row, index) => {
                              let status = null;

                              if (row.configuration.status) {
                                status = row.configuration.status.find(
                                  (obj) => {
                                    return obj.value === parseInt(row.value);
                                  }
                                );
                              }

                              if (
                                row.value_type === "temperatura" ||
                                row.value_type === "controlador de nível"
                              ) {
                              } else {
                                if (row.status && row.configuration.status) {
                                  let custom_status =
                                    row.configuration.status.find(
                                      (e) => e.value === row.status
                                    );

                                  if (custom_status) {
                                    status.color = custom_status.color;
                                    status.name = custom_status.name;
                                  }
                                }
                              }

                              if (row.configuration.visible) {
                                if (
                                  row.type === "alarme" &&
                                  row.configuration.visible
                                ) {
                                  return (
                                    <View key={index} style={styles.panelItem}>
                                      <Popover
                                        placement={
                                          position === "auto"
                                            ? undefined
                                            : position
                                        }
                                        trigger={(triggerProps) => {
                                          return (
                                            <Pressable
                                              bg="gray.200"
                                              rounded="8"
                                              shadow={3}
                                              style={
                                                row.configuration.command
                                                  ? {
                                                      borderWidth: 2,
                                                      borderColor: "#06b6d4",
                                                    }
                                                  : {
                                                      borderWidth: 1,
                                                      borderColor: "#404040",
                                                    }
                                              }
                                              {...triggerProps}
                                              onPressIn={() => [
                                                setReportList([]),
                                                setBlockFeedback(false),
                                                setConfigNotification(false),
                                              ]}
                                            >
                                              <Text style={styles.itemName}>
                                                {row.name}
                                              </Text>

                                              <View
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                {RenderIcon(
                                                  row.configuration.value_type,
                                                  row
                                                )}
                                              </View>

                                              {status &&
                                              status.name &&
                                              status.color ? (
                                                <Text
                                                  style={{
                                                    textAlign: "center",
                                                    fontSize: 11,
                                                    color: row.error
                                                      ? "#000000"
                                                      : status.color
                                                      ? status.color
                                                      : "#000000",
                                                  }}
                                                >
                                                  {row.error
                                                    ? row.error_name
                                                    : status.name}
                                                </Text>
                                              ) : (
                                                false
                                              )}

                                              <View
                                                mt="2"
                                                mb="1"
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <Text
                                                  color={"gray.900"}
                                                  fontSize={8}
                                                >
                                                  {row.updated_at}
                                                </Text>
                                              </View>
                                            </Pressable>
                                          );
                                        }}
                                      >
                                        <Popover.Content w="56">
                                          <Popover.Arrow />
                                          <Popover.Body>
                                            {row.configuration.command ? (
                                              <Button
                                                colorScheme="green"
                                                mb="2"
                                                onPress={() => [
                                                  setIsOpen(false),
                                                  sendCommand(
                                                    row.function,
                                                    row.device
                                                  ),
                                                ]}
                                                leftIcon={
                                                  <MaterialIcons
                                                    name={"send"}
                                                    size={15}
                                                    color={"#fff"}
                                                  />
                                                }
                                              >
                                                Enviar comando
                                              </Button>
                                            ) : (
                                              <></>
                                            )}

                                            <Button
                                              colorScheme="teal"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalReports(true),
                                                loadReports(
                                                  1,
                                                  row.device,
                                                  row.id,
                                                  row
                                                ),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"report"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Relatórios
                                            </Button>

                                            <Button
                                              colorScheme="warning"
                                              mt="2"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalConfigNotification(
                                                  true
                                                ),
                                                setConfigNotification({
                                                  device: row.device,
                                                  feedback: row.id,
                                                }),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"notifications"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Notificações
                                            </Button>
                                          </Popover.Body>
                                        </Popover.Content>
                                      </Popover>
                                    </View>
                                  );
                                }
                              }
                            })}
                        </View>
                      </>
                    ) : (
                      <></>
                    )}

                    {feedback.find((e) => e.type === "controle de nível") ? (
                      <>
                        <View style={styles.temperatureRow}>
                          <View
                            style={{
                              width: "100%",
                              height: 25,
                              marginTop: 10,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Text color={"white"} fontWeight={"bold"}>
                              Controle de nível
                            </Text>
                          </View>

                          {feedback.length > 0 &&
                            feedback.map((row, index) => {
                              let status = null;

                              if (row.configuration.status) {
                                status = row.configuration.status.find(
                                  (obj) => {
                                    return obj.value === parseInt(row.value);
                                  }
                                );
                              }

                              if (
                                row.value_type === "temperatura" ||
                                row.value_type === "controlador de nível"
                              ) {
                              } else {
                                if (row.status && row.configuration.status) {
                                  let custom_status =
                                    row.configuration.status.find(
                                      (e) => e.value === row.status
                                    );

                                  if (custom_status) {
                                    status.color = custom_status.color;
                                    status.name = custom_status.name;
                                  }
                                }
                              }

                              if (row.configuration.visible) {
                                if (
                                  row.type === "controle de nível" &&
                                  row.configuration.visible
                                ) {
                                  return (
                                    <View key={index} style={styles.panelItem}>
                                      <Popover
                                        placement={
                                          position === "auto"
                                            ? undefined
                                            : position
                                        }
                                        trigger={(triggerProps) => {
                                          return (
                                            <Pressable
                                              h="32"
                                              bg="gray.600"
                                              borderColor="muted.800"
                                              rounded="8"
                                              shadow={3}
                                              style={
                                                row.configuration.command
                                                  ? {
                                                      borderWidth: 2,
                                                      borderColor: "#06b6d4",
                                                    }
                                                  : {
                                                      borderWidth: 1,
                                                      borderColor: "#404040",
                                                    }
                                              }
                                              {...triggerProps}
                                              onPressIn={() => [
                                                setReportList([]),
                                                setBlockFeedback(false),
                                                setConfigNotification(false),
                                              ]}
                                            >
                                              <Text style={styles.itemName}>
                                                {row.name}
                                              </Text>

                                              <View
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                {RenderIcon(
                                                  row.configuration.value_type,
                                                  row
                                                )}
                                              </View>

                                              {status &&
                                              status.name &&
                                              status.color ? (
                                                <Text
                                                  style={{
                                                    textAlign: "center",
                                                    fontSize: 11,
                                                    color: row.error
                                                      ? "#000000"
                                                      : status.color
                                                      ? status.color
                                                      : "#000000",
                                                  }}
                                                >
                                                  {row.error
                                                    ? row.error_name
                                                    : status.name}
                                                </Text>
                                              ) : (
                                                false
                                              )}

                                              <View
                                                mt="2"
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <Text
                                                  color={"black"}
                                                  fontSize={8}
                                                >
                                                  {row.updated_at}
                                                </Text>
                                              </View>
                                            </Pressable>
                                          );
                                        }}
                                      >
                                        <Popover.Content w="56">
                                          <Popover.Arrow />
                                          <Popover.Body>
                                            {row.configuration.command ? (
                                              <Button
                                                colorScheme="green"
                                                mb="2"
                                                onPress={() => [
                                                  setIsOpen(false),
                                                  sendCommand(
                                                    row.function,
                                                    row.device
                                                  ),
                                                ]}
                                                leftIcon={
                                                  <MaterialIcons
                                                    name={"send"}
                                                    size={15}
                                                    color={"#fff"}
                                                  />
                                                }
                                              >
                                                Enviar comando
                                              </Button>
                                            ) : (
                                              <></>
                                            )}

                                            <Button
                                              colorScheme="teal"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalReports(true),
                                                loadReports(
                                                  1,
                                                  row.device,
                                                  row.id,
                                                  row
                                                ),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"report"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Relatórios
                                            </Button>

                                            <Button
                                              colorScheme="warning"
                                              mt="2"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalConfigNotification(
                                                  true
                                                ),
                                                setConfigNotification({
                                                  device: row.device,
                                                  feedback: row.id,
                                                }),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"notifications"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Notificações
                                            </Button>
                                          </Popover.Body>
                                        </Popover.Content>
                                      </Popover>
                                    </View>
                                  );
                                }
                              }
                            })}

                          {feedback.find((e) => e.alias === "100%") &&
                          feedback.find((e) => e.alias === "100%").status ===
                            1 ? (
                            <>
                              <View style={{ marginTop: 20 }}>
                                <CircularProgress
                                  radius={60}
                                  value={100}
                                  valueSuffix={"%"}
                                  activeStrokeWidth={10}
                                  progressValueColor={"white"}
                                  activeStrokeColor={"#6096B4"}
                                  activeStrokeSecondaryColor={"#93BFCF"}
                                  progressValueFontSize={40}
                                  // maxValue={10}
                                  inActiveStrokeOpacity={0.7}
                                />
                              </View>
                            </>
                          ) : (
                            <>
                              {feedback.find((e) => e.alias === "75%") &&
                              feedback.find((e) => e.alias === "75%").status ===
                                1 ? (
                                <>
                                  <View style={{ marginTop: 20 }}>
                                    <CircularProgress
                                      radius={60}
                                      value={75}
                                      valueSuffix={"%"}
                                      activeStrokeWidth={10}
                                      progressValueColor={"white"}
                                      activeStrokeColor={"#6096B4"}
                                      activeStrokeSecondaryColor={"#93BFCF"}
                                      progressValueFontSize={40}
                                      // maxValue={10}
                                      inActiveStrokeOpacity={0.7}
                                    />
                                  </View>
                                </>
                              ) : (
                                <>
                                  {feedback.find((e) => e.alias === "50%") &&
                                  feedback.find((e) => e.alias === "50%")
                                    .status === 1 ? (
                                    <>
                                      <View style={{ marginTop: 20 }}>
                                        <CircularProgress
                                          radius={60}
                                          value={50}
                                          valueSuffix={"%"}
                                          activeStrokeWidth={10}
                                          progressValueColor={"white"}
                                          activeStrokeColor={"#6096B4"}
                                          activeStrokeSecondaryColor={"#93BFCF"}
                                          progressValueFontSize={40}
                                          // maxValue={10}
                                          inActiveStrokeOpacity={0.7}
                                        />
                                      </View>
                                    </>
                                  ) : (
                                    <>
                                      {feedback.find(
                                        (e) => e.alias === "25%"
                                      ) &&
                                      feedback.find((e) => e.alias === "25%")
                                        .status === 1 ? (
                                        <>
                                          <View style={{ marginTop: 20 }}>
                                            <CircularProgress
                                              radius={60}
                                              value={25}
                                              valueSuffix={"%"}
                                              activeStrokeWidth={10}
                                              progressValueColor={"white"}
                                              activeStrokeColor={"#6096B4"}
                                              activeStrokeSecondaryColor={
                                                "#93BFCF"
                                              }
                                              progressValueFontSize={40}
                                              // maxValue={10}
                                              inActiveStrokeOpacity={0.7}
                                            />
                                          </View>
                                        </>
                                      ) : (
                                        <></>
                                      )}
                                    </>
                                  )}
                                </>
                              )}
                            </>
                          )}
                        </View>
                      </>
                    ) : (
                      <></>
                    )}

                    {feedback.find((e) => e.type === "ultrassom") ? (
                      <>
                        <View style={styles.panelRowFlex}>
                          <View
                            style={{
                              width: "100%",
                              height: 25,
                              marginTop: 10,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Text color={"white"} fontWeight={"bold"}>
                              Controle de nível (ultrasom)
                            </Text>
                          </View>

                          {feedback.length > 0 &&
                            feedback.map((row, index) => {
                              let gauge = row.extra_values
                                ? (row?.extra_values?.percentage * 1) / 100
                                : 0;

                              let status = null;

                              if (row.configuration.status) {
                                status = row.configuration.status.find(
                                  (obj) => {
                                    return obj.value === parseInt(row.value);
                                  }
                                );
                              }

                              if (
                                row.value_type === "temperatura" ||
                                row.value_type === "controlador de nível"
                              ) {
                              } else {
                                if (row.status && row.configuration.status) {
                                  let custom_status =
                                    row.configuration.status.find(
                                      (e) => e.value === row.status
                                    );

                                  if (custom_status) {
                                    status.color = custom_status.color;
                                    status.name = custom_status.name;
                                  }
                                }
                              }

                              if (row.configuration.visible) {
                                if (
                                  row.type === "ultrassom" &&
                                  row.configuration.visible
                                ) {
                                  return (
                                    <View key={index} style={styles.panelItem2}>
                                      <Popover
                                        placement={
                                          position === "auto"
                                            ? undefined
                                            : position
                                        }
                                        trigger={(triggerProps) => {
                                          return (
                                            <Pressable
                                              bg="gray.600"
                                              rounded="8"
                                              shadow={3}
                                              style={
                                                row.configuration.command
                                                  ? {
                                                      borderWidth: 2,
                                                      borderColor: "#06b6d4",
                                                    }
                                                  : {
                                                      borderWidth: 1,
                                                      borderColor: "#404040",
                                                    }
                                              }
                                              {...triggerProps}
                                              onPressIn={() => [
                                                setReportList([]),
                                                setBlockFeedback(false),
                                                setConfigNotification(false),
                                              ]}
                                            >
                                              <Text style={styles.itemName}>
                                                {row.name}
                                              </Text>
                                              {row.extra_values.percentage >
                                              100 ? (
                                                <View
                                                  style={{
                                                    backgroundColor: "#F75656",
                                                    height: 50,
                                                    margin: 10,
                                                    borderRadius: 5,
                                                  }}
                                                >
                                                  <View
                                                    style={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                      height: "100%",
                                                    }}
                                                  >
                                                    <View
                                                      style={{
                                                        width: "15%",
                                                        height: "100%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "center",
                                                      }}
                                                    >
                                                      <MaterialCommunityIcons
                                                        name={
                                                          "water-alert-outline"
                                                        }
                                                        size={25}
                                                        color="white"
                                                      />
                                                    </View>

                                                    <View
                                                      style={{
                                                        width: "85%",
                                                        height: "100%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                      }}
                                                    >
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                          fontWeight: "bold",
                                                          fontSize: 20,
                                                          marginTop: 2,
                                                        }}
                                                      >
                                                        Extravasão
                                                      </Text>
                                                    </View>
                                                  </View>
                                                </View>
                                              ) : (
                                                <></>
                                              )}

                                              {row.extra_values.error ? (
                                                <View
                                                  style={{
                                                    backgroundColor: row
                                                      .extra_values.error
                                                      .background
                                                      ? row.extra_values.error
                                                          .background
                                                      : "#F75656",
                                                    height: 50,
                                                    margin: 10,
                                                    borderRadius: 5,
                                                  }}
                                                >
                                                  <View
                                                    style={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                      height: "100%",
                                                    }}
                                                  >
                                                    <View
                                                      style={{
                                                        width: "15%",
                                                        height: "100%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "center",
                                                      }}
                                                    >
                                                      <MaterialCommunityIcons
                                                        name={
                                                          row.extra_values.error
                                                            .icon
                                                            ? row.extra_values
                                                                .error.icon
                                                            : "help-circle"
                                                        }
                                                        size={25}
                                                        color="white"
                                                      />
                                                    </View>

                                                    <View
                                                      style={{
                                                        width: "85%",
                                                        height: "100%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                      }}
                                                    >
                                                      <Text
                                                        style={{
                                                          color: row
                                                            .extra_values.error
                                                            .text_color
                                                            ? row.extra_values
                                                                .error
                                                                .text_color
                                                            : "white",
                                                          fontWeight: "bold",
                                                          fontSize: 20,
                                                          marginTop: 2,
                                                        }}
                                                      >
                                                        {
                                                          row.extra_values.error
                                                            .message
                                                        }
                                                      </Text>
                                                    </View>
                                                  </View>
                                                </View>
                                              ) : (
                                                <></>
                                              )}

                                              <View
                                                style={{
                                                  display: "flex",
                                                  flexDirection: "row",
                                                  marginLeft: 20,
                                                  marginRight: 20,
                                                }}
                                              >
                                                <View
                                                  style={{
                                                    width: "50%",
                                                    minHeight: 60,
                                                    display: "flex",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                  }}
                                                >
                                                  <View
                                                    style={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                    }}
                                                  >
                                                    <View
                                                      style={{
                                                        width: "20%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "center",
                                                      }}
                                                    >
                                                      <MaterialCommunityIcons
                                                        name={"cup-water"}
                                                        size={25}
                                                        color="white"
                                                      />
                                                    </View>

                                                    <View
                                                      style={{ width: "80%" }}
                                                    >
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                          fontWeight: "bold",
                                                        }}
                                                      >
                                                        Capacidade máx.
                                                      </Text>
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                        }}
                                                      >
                                                        {row.extra.volume_caixa}{" "}
                                                        L
                                                      </Text>
                                                    </View>
                                                  </View>
                                                </View>
                                                <View
                                                  style={{
                                                    width: "50%",
                                                    minHeight: 60,
                                                    display: "flex",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                  }}
                                                >
                                                  <View
                                                    style={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                      justifyContent:
                                                        "flex-end",
                                                    }}
                                                  >
                                                    <View
                                                      style={{
                                                        width: "70%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "flex-end",
                                                      }}
                                                    >
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                          fontWeight: "bold",
                                                        }}
                                                      >
                                                        Volume atual
                                                      </Text>
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                        }}
                                                      >
                                                        {
                                                          row.extra_values
                                                            .volume
                                                        }{" "}
                                                        L
                                                      </Text>
                                                    </View>
                                                    <View
                                                      style={{
                                                        width: "30%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "center",
                                                      }}
                                                    >
                                                      <MaterialCommunityIcons
                                                        name={"water-pump"}
                                                        size={25}
                                                        color="white"
                                                      />
                                                    </View>
                                                  </View>
                                                </View>
                                              </View>

                                              <View
                                                style={{
                                                  display: "flex",
                                                  flexDirection: "row",
                                                  marginLeft: 20,
                                                  marginRight: 20,
                                                }}
                                              >
                                                <View
                                                  style={{
                                                    width: "50%",
                                                    minHeight: 60,
                                                    display: "flex",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                  }}
                                                >
                                                  <View
                                                    style={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                      justifyContent: "center",
                                                      alignItems: "center",
                                                    }}
                                                  >
                                                    <View
                                                      style={{
                                                        width: "20%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "center",
                                                      }}
                                                    >
                                                      <MaterialCommunityIcons
                                                        name={"water-check"}
                                                        size={25}
                                                        color="white"
                                                      />
                                                    </View>

                                                    <View
                                                      style={{ width: "80%" }}
                                                    >
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                          fontWeight: "bold",
                                                        }}
                                                      >
                                                        Consumo
                                                      </Text>

                                                      <Text
                                                        style={{
                                                          color: "white",
                                                        }}
                                                      >
                                                        {
                                                          row.extra_values
                                                            .restante
                                                        }{" "}
                                                        L / H
                                                      </Text>
                                                    </View>
                                                  </View>
                                                </View>

                                                <View
                                                  style={{
                                                    width: "50%",
                                                    minHeight: 60,
                                                    display: "flex",
                                                    justifyContent: "center",
                                                    alignItems: "center",
                                                  }}
                                                >
                                                  <View
                                                    style={{
                                                      display: "flex",
                                                      flexDirection: "row",
                                                      justifyContent:
                                                        "flex-end",
                                                    }}
                                                  >
                                                    <View
                                                      style={{
                                                        width: "70%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "flex-end",
                                                      }}
                                                    >
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                          fontWeight: "bold",
                                                        }}
                                                      >
                                                        Autonomia
                                                      </Text>
                                                      <Text
                                                        style={{
                                                          color: "white",
                                                        }}
                                                      >
                                                        {
                                                          row?.extra_values
                                                            ?.clock
                                                        }{" "}
                                                        Horas
                                                      </Text>
                                                    </View>
                                                    <View
                                                      style={{
                                                        width: "30%",
                                                        display: "flex",
                                                        justifyContent:
                                                          "center",
                                                        alignItems: "center",
                                                      }}
                                                    >
                                                      <MaterialCommunityIcons
                                                        name={"clock"}
                                                        size={25}
                                                        color="white"
                                                      />
                                                    </View>
                                                  </View>
                                                </View>
                                              </View>

                                              <View
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                  marginTop: 20,
                                                }}
                                              >
                                                <View
                                                  style={{
                                                    position: "absolute",
                                                    zIndex: 2,
                                                  }}
                                                >
                                                  <Text
                                                    style={{
                                                      color: "white",
                                                      fontWeight: "bold",
                                                    }}
                                                  >
                                                    {
                                                      row?.extra_values
                                                        ?.percentage
                                                    }
                                                    %
                                                  </Text>
                                                </View>

                                                <View
                                                  style={{
                                                    width: 100,
                                                    minHeight: 100,
                                                    transform: [
                                                      { rotate: "-90deg" },
                                                    ],
                                                  }}
                                                >
                                                  <ProgressBar
                                                    progress={gauge}
                                                    height={100}
                                                    width={100}
                                                  />
                                                </View>
                                              </View>

                                              <View
                                                mt="4"
                                                mb="2"
                                                style={{
                                                  display: "flex",
                                                  justifyContent: "center",
                                                  alignItems: "center",
                                                }}
                                              >
                                                <Text
                                                  color={"black"}
                                                  fontSize={8}
                                                >
                                                  {row.updated_at}
                                                </Text>
                                                <Text
                                                  color={"gray.300"}
                                                  fontWeight="bold"
                                                  fontSize={9}
                                                >
                                                  Ult. atualização
                                                </Text>
                                              </View>
                                            </Pressable>
                                          );
                                        }}
                                      >
                                        <Popover.Content w="56">
                                          <Popover.Arrow />
                                          <Popover.Body>
                                            {row.configuration.command ? (
                                              <Button
                                                colorScheme="green"
                                                mb="2"
                                                onPress={() => [
                                                  setIsOpen(false),
                                                  sendCommand(
                                                    row.function,
                                                    row.device
                                                  ),
                                                ]}
                                                leftIcon={
                                                  <MaterialIcons
                                                    name={"send"}
                                                    size={15}
                                                    color={"#fff"}
                                                  />
                                                }
                                              >
                                                Enviar comando
                                              </Button>
                                            ) : (
                                              <></>
                                            )}

                                            <Button
                                              colorScheme="teal"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalReports(true),
                                                loadReports(
                                                  1,
                                                  row.device,
                                                  row.id,
                                                  row
                                                ),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"report"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Relatórios
                                            </Button>

                                            <Button
                                              colorScheme="warning"
                                              mt="2"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalConfigNotification(
                                                  true
                                                ),
                                                setConfigNotification({
                                                  device: row.device,
                                                  feedback: row.id,
                                                }),
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"notifications"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Notificações
                                            </Button>

                                            <Button
                                              colorScheme="primary"
                                              mt="2"
                                              onPress={() => [
                                                setIsOpen(false),
                                                setModalConfig(true),
                                                setDev(row),
                                                // openConfig(row)
                                              ]}
                                              leftIcon={
                                                <MaterialIcons
                                                  name={"settings"}
                                                  size={15}
                                                  color={"#fff"}
                                                />
                                              }
                                            >
                                              Configurações
                                            </Button>
                                          </Popover.Body>
                                        </Popover.Content>
                                      </Popover>
                                    </View>
                                  );
                                }
                              }
                            })}
                        </View>
                      </>
                    ) : (
                      <></>
                    )}

                    {feedback.find((e) => e.type === "portão") ? (
                      <>
                        <View style={styles.panelRowFlex}>
                          <View
                            style={{
                              width: "100%",
                              height: 25,
                              marginTop: 10,
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <Text color={"black"} fontWeight={"bold"}>
                              Portão c/ Iluminação
                            </Text>
                          </View>

                          <View style={{ width: "100%", padding: 10 }}>
                            {renderPortaoIluminacao()}
                          </View>
                        </View>
                      </>
                    ) : (
                      <></>
                    )}

                    <View style={styles.rowFlex}>
                      {feedback.length > 0 &&
                        feedback.map((row, index) => {
                          if (row.configuration.visible) {
                            if (row.type === "painel") {
                            } else if (row.type === "controle de nível") {
                            } else if (row.type === "ultrassom") {
                            } else if (row.type === "alarme") {
                            } else if (row.type === "portão") {
                            } else {
                              return (
                                <View key={index} style={styles.rowItem}>
                                  <Feedback
                                    name={row.name}
                                    data={row}
                                    token={token}
                                    fallback={(state) =>
                                      setFallbackVisible(state)
                                    }
                                  />
                                </View>
                              );
                            }
                          }
                        })}
                    </View>
                  </>
                )}
              </ScrollView>
            </View>
          </>
        )}
      </SafeAreaView>

      <Modal animationType="slide" transparent={true} visible={modalReports}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.headerCloseContainer}>
              <Pressable onPress={() => setModalReports(false)}>
                <MaterialIcons name={"close"} size={25} color={"#fff"} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            style={styles.modalScrollview}
            onScroll={({ nativeEvent }) => {
              if (isCloseToBottom(nativeEvent)) {
                loadMore();
              }
            }}
            scrollEventThrottle={400}
          >
            {reportList.length > 0 &&
              reportList.map((row, index) => {
                return (
                  <View key={index} style={{ margin: 5 }}>
                    <Box
                      style={{
                        borderWidth: 1,
                        borderColor: "#DDD",
                        margin: 5,
                        borderRadius: 5,
                      }}
                    >
                      <View
                        style={{
                          display: "flex",
                          flexDirection: "row",
                          height: 60,
                        }}
                      >
                        <View
                          style={{
                            width: "15%",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <Avatar
                            bg={
                              row?.notification?.alert ? "red.500" : "cyan.500"
                            }
                            mr="1"
                            size={8}
                          >
                            <MaterialIcons
                              name={
                                row?.notification?.alert ? "warning" : "info"
                              }
                              size={15}
                              color="white"
                            />
                          </Avatar>
                        </View>
                        <View
                          style={{
                            width: "85%",
                            justifyContent: "center",
                            display: "flex",
                            flexDirection: "row",
                          }}
                        >
                          <View
                            style={{
                              justifyContent: "center",
                              alignItems: "flex-start",
                              width: "60%",
                            }}
                          >
                            {row?.notification?.ultrassom?.value ? (
                              <Text
                                color="white"
                                fontWeight={"500"}
                                fontSize={12}
                                mr="2"
                              >
                                Caixa em {row?.notification?.ultrassom?.value}%
                              </Text>
                            ) : (
                              <Text
                                color="white"
                                fontWeight={"500"}
                                fontSize={12}
                                mr="2"
                              >
                                {row?.notification?.label}
                              </Text>
                            )}
                          </View>

                          <View
                            style={{
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              width: "40%",
                            }}
                          >
                            <Text
                              color="white"
                              fontWeight={"400"}
                              fontSize={12}
                              mr="2"
                            >
                              {row?.created_at}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </Box>
                  </View>
                );
              })}

            {loadingReports ? (
              <View style={styles.loadingContainer}>
                <Spinner
                  accessibilityLabel="Loading..."
                  color="green.500"
                  size="lg"
                />
                <Text color={"white"}>Carregando...</Text>
              </View>
            ) : (
              <></>
            )}
          </ScrollView>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalConfigNotification}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.headerCloseContainer}>
              <Pressable onPress={() => setModalConfigNotification(false)}>
                <MaterialIcons name={"close"} size={25} color={"#fff"} />
              </Pressable>
            </View>
          </View>

          <ScrollView style={styles.modalScrollview}>
            <View style={{ padding: 20 }}>
              <View
                style={{
                  borderWidth: 1,
                  padding: 10,
                  margin: 10,
                  borderRadius: 8,
                  borderColor: "#8E8E8E",
                }}
              >
                <Text color="white" fontWeight={"bold"} fontSize={16}>
                  {" "}
                  Configurações de notificação
                </Text>

                <View>
                  <HStack alignItems="center" space={4}>
                    <Text color="white" fontWeight={"bold"} fontSize={14}>
                      Enviar notificações ao Ligar
                    </Text>
                    <Switch
                      defaultIsChecked
                      isChecked={notificationOn}
                      size="md"
                      onToggle={(e) => changeNotificationConfig("on device", e)}
                    />
                  </HStack>

                  <HStack alignItems="center" space={4}>
                    <Text color="white" fontWeight={"bold"} fontSize={14}>
                      Enviar notificações ao Desligar
                    </Text>
                    <Switch
                      defaultIsChecked
                      isChecked={notificationOff}
                      size="md"
                      onToggle={(e) =>
                        changeNotificationConfig("off device", e)
                      }
                    />
                  </HStack>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal animationType="slide" transparent={true} visible={modalConfig}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View style={styles.headerCloseContainer}>
              <Pressable onPress={() => [setModalConfig(false)]}>
                <MaterialIcons name={"close"} size={25} color={"#fff"} />
              </Pressable>
            </View>
          </View>

          <ScrollView style={styles.modalScrollview}>
            <View style={{ padding: 20 }}>
              <View
                style={{
                  borderWidth: 1,
                  padding: 10,
                  margin: 10,
                  borderRadius: 8,
                  borderColor: "#8E8E8E",
                }}
              >
                <Text color="white" fontWeight={"bold"} fontSize={16}>
                  {" "}
                  Configurações
                </Text>

                <View
                  style={{
                    borderWidth: 1,
                    padding: 10,
                    margin: 10,
                    borderRadius: 8,
                    borderColor: "gray",
                  }}
                >
                  <Text style={{ color: "white", fontWeight: "bold" }}>
                    Caixa 1
                  </Text>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Ligar bomba se o nível for inferior (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) => setOnPercentage1(value)}
                      value={onPercentage1}
                    />
                  </FormControl>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Desligar bomba se o nível for superior (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) => setOffPercentage1(value)}
                      value={offPercentage1}
                    />
                  </FormControl>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Extravasão acima de (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) =>
                        setExtravasaoOnPercentage1(value)
                      }
                      value={extravasaoOnPercentage1}
                    />
                  </FormControl>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Nível crítico abaixo de (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) => setCriticoOnPercentage1(value)}
                      value={criticoOnPercentage1}
                    />
                  </FormControl>
                </View>

                <View
                  style={{
                    borderWidth: 1,
                    padding: 10,
                    margin: 10,
                    borderRadius: 8,
                    borderColor: "gray",
                  }}
                >
                  <Text style={{ color: "white", fontWeight: "bold" }}>
                    Caixa 2
                  </Text>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Ligar bomba se o nível for inferior (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) => setOnPercentage2(value)}
                      value={onPercentage2}
                    />
                  </FormControl>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Desligar bomba se o nível for superior (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) => setOffPercentage2(value)}
                      value={offPercentage2}
                    />
                  </FormControl>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Extravasão acima de (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) =>
                        setExtravasaoOnPercentage2(value)
                      }
                      value={extravasaoOnPercentage2}
                    />
                  </FormControl>

                  <FormControl isRequired style={{ marginTop: 10 }}>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Nível crítico abaixo de (%)
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      placeholder="0 - 100"
                      onChangeText={(value) => setCriticoOnPercentage2(value)}
                      value={criticoOnPercentage2}
                    />
                  </FormControl>
                </View>
              </View>

              <Button
                mt="2"
                colorScheme="success"
                leftIcon={
                  loadingFormConfiguration ? (
                    <></>
                  ) : (
                    <MaterialIcons
                      name={"check-circle"}
                      size={20}
                      color="white"
                    />
                  )
                }
                onPress={() => submitConfiguration()}
                disabled={loadingFormConfiguration}
              >
                {loadingFormConfiguration ? (
                  <Spinner
                    color="white"
                    accessibilityLabel="Loading posts"
                    size="sm"
                  />
                ) : (
                  <>Salvar</>
                )}
              </Button>
            </View>
          </ScrollView>
        </View>
      </Modal>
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

  rowFlex: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
  },

  temperatureRow: {
    // flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
    margin: 10,
    backgroundColor: "#3f3f46",
    borderRadius: 10,
  },

  panelRowFlex: {
    // flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 20,
    margin: 10,
    backgroundColor: "#e9e9eb",
    borderRadius: 10,
  },

  rowItem: {
    width: "30%",
    margin: "1%",
  },

  panelItem: {
    width: "30%",
    margin: "1%",

    // borderWidth: 1,
    borderRadius: 10,
    // borderColor: '#27272a',

    height: 130,
    marginTop: 15,
  },

  panelItem2: {
    width: "90%",
    margin: "1%",

    // borderWidth: 1,
    borderRadius: 10,
    // borderColor: '#27272a',

    // height: 115,
    marginTop: 10,
    marginBottom: 10,
  },

  itemName: {
    fontSize: 10,
    color: "black",
    textAlign: "center",
    marginTop: 8,
  },

  temperatureContainer: {
    marginTop: 5,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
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

  headerTitle: {
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
    width: "75%",
  },

  modalContainer: {
    backgroundColor: "#737373",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 100,
    borderTopRightRadius: 25,
    borderTopLeftRadius: 25,
  },

  modalHeader: {
    display: "flex",
    width: "95%",
    height: 30,
    marginTop: 10,
  },

  headerCloseContainer: {
    height: 30,
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
  },

  modalScrollview: {
    width: "100%",
  },
});
