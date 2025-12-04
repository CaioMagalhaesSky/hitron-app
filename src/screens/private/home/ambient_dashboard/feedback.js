import {
  View,
  Text,
  Pressable,
  useToast,
  Popover,
  Button,
  ScrollView,
  Spinner,
  Box,
  Avatar,
  VStack,
  FormControl,
  Input,
  HStack,
  Divider,
  Switch,
  Actionsheet,
} from "native-base";
import React, { useEffect, useState } from "react";
import { Alert, Modal, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import CircularProgress from "react-native-circular-progress-indicator";
import axios from "axios";
import { endPoint } from "../../../../constants/default";
import { DefaultToast } from "../../../../components/CustomToast";

export const Feedback = (props) => {
  const toast = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState("auto");
  const [modalReports, setModalReports] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);
  const [reportList, setReportList] = useState([]);
  const [page, setPage] = useState(false);
  const [device, setDevice] = useState(false);
  const [feedback, setFeedBack] = useState(false);
  const [data, setData] = useState(false);
  const [modalConfig, setModalConfig] = useState(false);
  const [config, setConfig] = useState(false);
  const [rules, setRules] = useState([]);
  const [blockFeedback, setBlockFeedback] = useState(false);
  const [loadingFormConfiguration, setLoadingFormConfiguration] =
    useState(false);
  const [valueType, setValueType] = useState(false);
  const [icon, setIcon] = useState(false);
  const [color, setColor] = useState(false);
  const [visible, setVisible] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [command, setCommand] = useState(false);
  const [status, setStatus] = useState(false);
  const [modalConfigNotification, setModalConfigNotification] = useState(false);
  const [configNotification, setConfigNotification] = useState(false);
  const [notificationOn, setNotificationOn] = useState(true);
  const [notificationOff, setNotificationOff] = useState(true);
  const [createNotificationConfig, setCreateNotificationConfig] =
    useState(false);
  const [createNotification2Config, setCreateNotification2Config] =
    useState(false);
  const [actionOpen, setActionOpen] = useState(false);
  const [commands, setCommands] = useState([]);
  const [deviceSelected, setDeviceSelected] = useState(false);

  const sendCommand = async (command, device, data) => {
    if (data.configuration.commands) {
      if (data.configuration.commands.length === 1) {
        submitCommand(command, device, data);
      } else {
        setCommands(data.configuration.commands);
        setActionOpen(true);
        setDeviceSelected(device);
      }
    } else {
      submitCommand(command, device, data);
    }
  };

  const submitCommand = async (command, device, data) => {
    setActionOpen(false);
    // console.log(command);
    // console.log(device);
    props.fallback(true);
    try {
      const config = {
        headers: { Authorization: `Bearer ${props.token}` },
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
    props.fallback(false);
  };

  const loadReports = async (page, device, feedback, data) => {
    if (blockFeedback) {
    } else {
      setPage(page);
      setDevice(device);
      setFeedBack(feedback);
      setData(data);

      setLoadingReports(true);

      try {
        const response = await axios.get(
          endPoint +
            `/api/v1/private/devices/notifications/list/${device}?device_feedback_id=${feedback}&limit=10&page=${page}&limit=20`,
          {
            headers: { Authorization: `Bearer ${props.token}` },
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

  const openConfig = (data) => {
    setLoadingFormConfiguration(false);
    setConfig(data);
    setRules(data.configuration.rules);
    setValueType(data.configuration.value_type);
    setIcon(data.configuration.icon);
    setColor(data.configuration.color);
    setVisible(data.configuration.visible);

    if (data.configuration.value_type !== "temperatura") {
      setCommand(data.configuration.command);
      setNotifications(data.configuration.notifications);
      setStatus(data.configuration.status);
    }
  };

  const renderDeviceFeedback = () => {
    let status = null;

    if (props.data.configuration.status) {
      status = props.data.configuration.status.find((obj) => {
        return obj.value === parseInt(props.data.value);
      });
    }

    if (props.data.configuration.visible) {
      if (
        props.data.value_type === "temperatura" ||
        props.data.value_type === "controlador de nível"
      ) {
      } else {
        if (props.data.status && props.data.configuration.status) {
          let custom_status = props.data.configuration.status.find(
            (e) => e.value === props.data.status
          );

          if (custom_status) {
            status.color = custom_status.color;
            status.name = custom_status.name;
          }
        }
      }

      return (
        <View>
          <Popover
            placement={position === "auto" ? undefined : position}
            trigger={(triggerProps) => {
              return (
                <Pressable
                  h="32"
                  bg="gray.200"
                  borderColor="muted.800"
                  rounded="8"
                  shadow={3}
                  {...triggerProps}
                  onPress={() => setIsOpen(true)}
                  style={
                    props.data.configuration.command
                      ? {
                          borderWidth: 1,
                          borderColor: "#06b6d4",
                        }
                      : {
                          borderWidth: 1,
                          borderColor: "#404040",
                        }
                  }
                >
                  <Text style={styles.itemName}>{props.data.name}</Text>

                  <View>
                    {RenderIcon(
                      props.data.configuration.value_type,
                      props.data
                    )}
                  </View>

                  {status && status.name && status.color ? (
                    <Text
                      style={{
                        textAlign: "center",
                        fontSize: 11,
                        color: props.data.error
                          ? "#ef4444"
                          : status.color
                          ? status.color
                          : "#ccc",
                      }}
                    >
                      {props.data.error ? props.data.error_name : status.name}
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
                    <Text color={"gray.900"} fontSize={8}>
                      {props.data.updated_at}
                    </Text>
                  </View>
                </Pressable>
              );
            }}
            isOpen={isOpen}
            onClose={() => setIsOpen(!isOpen)}
          >
            <Popover.Content w="56">
              <Popover.Arrow />
              <Popover.Body>
                {props.data.configuration.command ? (
                  <Button
                    colorScheme="green"
                    mb="2"
                    onPress={() => [
                      setIsOpen(false),
                      sendCommand(
                        props.data.function,
                        props.data.device,
                        props.data
                      ),
                    ]}
                    leftIcon={
                      <MaterialIcons name={"send"} size={15} color={"#fff"} />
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
                      props.data.device,
                      props.data.id,
                      props.data
                    ),
                  ]}
                  leftIcon={
                    <MaterialIcons name={"report"} size={15} color={"#fff"} />
                  }
                >
                  Relatórios
                </Button>

                <Button
                  colorScheme="primary"
                  mt="2"
                  onPress={() => [
                    setIsOpen(false),
                    setModalConfig(true),
                    openConfig(props.data),
                  ]}
                  leftIcon={
                    <MaterialIcons name={"settings"} size={15} color={"#fff"} />
                  }
                >
                  Configurações
                </Button>

                <Button
                  colorScheme="warning"
                  mt="2"
                  onPress={() => [
                    setIsOpen(false),
                    setModalConfigNotification(true),
                    setConfigNotification({
                      device: props.data.device,
                      feedback: props.data.id,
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
  };

  const RenderIcon = (value_type) => {
    let status = null;

    if (props.data.configuration.status) {
      status = props.data.configuration.status.find((obj) => {
        return obj.value === parseInt(props.data.value);
      });
    }

    switch (value_type) {
      default:
        if (props.data.error) {
          return (
            <View style={styles.iconContainer}>
              <MaterialIcons name={"cancel"} size={45} color={"#ef4444"} />
            </View>
          );
        } else {
          if (props.data.status && props.data.configuration.status) {
            let custom_status = props.data.configuration.status.find(
              (e) => e.value === props.data.status
            );

            if (custom_status) {
              status.color = custom_status.color;
              status.name = custom_status.name;
            }
          }

          if (status && status.color && status.name) {
            return (
              <View style={styles.iconContainer}>
                <MaterialIcons
                  name={
                    props.data.configuration.icon
                      ? props.data?.configuration?.icon
                      : "help"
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
                  props.data.configuration.icon
                    ? props.data?.configuration?.icon
                    : "help"
                }
                size={45}
                color={
                  props.data.configuration.color
                    ? props.data?.configuration?.color
                    : "#ccc"
                }
              />
            </View>;
          }
        }
        break;

      case "temperature":
        var temperature = parseFloat(props.data.value);
        return props.data.value ? (
          <View style={styles.temperatureContainer}>
            <CircularProgress
              radius={30}
              value={temperature}
              valueSuffix={"°C"}
              activeStrokeWidth={10}
              progressValueColor={"white"}
              activeStrokeColor={"#DC7225"}
              activeStrokeSecondaryColor={"#DCC325"}
              progressValueFontSize={10}
              maxValue={50}
              inActiveStrokeOpacity={0.7}
              progressFormatter={(value) => {
                "worklet";
                return value.toFixed(2);
              }}
            />
          </View>
        ) : (
          false
        );
        break;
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

  const handleRules = (index, value, field) => {
    let items = [...rules];
    let item = { ...items[index] };
    item[field] = value;
    items[index] = item;
    setRules(items);
  };

  const handleConfig = (value, field) => {
    setConfig({
      ...config,
      [field]: value,
    });
  };

  const submitConfiguration = async () => {
    if (valueType !== "temperatura") {
      setConfig({
        ...config,
        configuration: {
          rules: rules,
          value_type: valueType ? valueType : false,
          icon: icon ? icon : false,
          color: color ? color : false,
          visible: visible ? visible : false,
          command: command ? command : false,
          notifications: notifications ? notifications : false,
          status: status ? status : false,
        },
      });
    } else {
      setConfig({
        ...config,
        configuration: {
          rules: rules,
          value_type: valueType ? valueType : false,
          icon: icon ? icon : false,
          color: color ? color : false,
          visible: visible ? visible : false,
        },
      });
    }

    sendNewConfiguration();
  };

  useEffect(() => {
    async function fetchData() {
      if (loadingFormConfiguration) {
        try {
          await axios.post(
            endPoint +
              `/api/v1/private/devices/feedback/update/${config.device}/${config.function}`,
            config,
            {
              headers: { Authorization: `Bearer ${props.token}` },
            }
          );
          setModalConfig(false);
          toast.show({
            render: () => {
              return (
                <DefaultToast
                  title="Cadastro editado"
                  description={`As informações foram salvas com sucesso`}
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
                  title="Erro ao salvar informações"
                  description={`Verifique os dados e tente novamente`}
                  status="danger"
                />
              );
            },
          });
        }
        setLoadingFormConfiguration(false);
      }
    }

    fetchData();
  }, [loadingFormConfiguration]);

  const sendNewConfiguration = async () => {
    setLoadingFormConfiguration(true);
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
          headers: { Authorization: `Bearer ${props.token}` },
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
      // console.log('eeee')
      console.log(error.response);
    }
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
              headers: { Authorization: `Bearer ${props.token}` },
            }
          );
        } catch (error) {
          console.log(error.response);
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
              headers: { Authorization: `Bearer ${props.token}` },
            }
          );
        } catch (error) {
          console.log(error.response);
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

  return (
    <>
      {renderDeviceFeedback()}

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
                            <Text
                              color="white"
                              fontWeight={"500"}
                              fontSize={12}
                              mr="2"
                            >
                              {row?.notification?.label}
                            </Text>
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

                <VStack width="100%">
                  <FormControl isRequired>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Nome
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      value={config.name}
                      onChangeText={(value) => handleConfig(value, "name")}
                    />
                  </FormControl>
                </VStack>

                <VStack width="100%">
                  <FormControl isRequired>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Tipo
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      value={config.type}
                      onChangeText={(value) => handleConfig(value, "type")}
                    />
                  </FormControl>
                </VStack>

                <VStack width="100%">
                  <FormControl isRequired>
                    <FormControl.Label _text={{ bold: true, color: "white" }}>
                      Alias
                    </FormControl.Label>

                    <Input
                      height={12}
                      color={"white"}
                      value={config.alias}
                      onChangeText={(value) => handleConfig(value, "alias")}
                    />
                  </FormControl>
                </VStack>
              </View>

              {rules ? (
                <View>
                  {rules.map((row, index) => {
                    return (
                      <View
                        key={index}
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
                          Regra {index + 1}
                        </Text>
                        <VStack width="100%">
                          <FormControl isRequired>
                            <FormControl.Label
                              _text={{ bold: true, color: "white" }}
                            >
                              Alerta
                            </FormControl.Label>

                            <Input
                              height={12}
                              color={"white"}
                              value={row.label}
                              onChangeText={(value) =>
                                handleRules(index, value, "label")
                              }
                              _disabled
                            />
                          </FormControl>
                        </VStack>

                        <HStack width="50%">
                          <FormControl width={"90%"} isRequired>
                            <FormControl.Label
                              _text={{ bold: true, color: "white" }}
                            >
                              Tipo
                            </FormControl.Label>
                            <Input
                              height={12}
                              color={"white"}
                              value={
                                row.rule === "inf" ? "Inferior a" : "Superior a"
                              }
                              _disabled
                            />
                          </FormControl>

                          <FormControl marginLeft={"10%"} isRequired>
                            <FormControl.Label
                              _text={{ bold: true, color: "white" }}
                            >
                              Temperatura °C
                            </FormControl.Label>

                            <Input
                              keyboardType="numeric"
                              height={12}
                              color={"white"}
                              value={row.value.toString()}
                              onChangeText={(value) =>
                                handleRules(index, value, "value")
                              }
                            />
                          </FormControl>
                        </HStack>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <></>
              )}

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

      <Actionsheet isOpen={actionOpen} onClose={() => setActionOpen(false)}>
        <Actionsheet.Content>
          {commands.map((row, index) => {
            return (
              <Actionsheet.Item
                key={index}
                onPress={() => submitCommand(row.function, deviceSelected)}
              >
                {row.label}
              </Actionsheet.Item>
            );
          })}
        </Actionsheet.Content>
      </Actionsheet>
    </>
  );
};

const styles = StyleSheet.create({
  rowItem: {
    width: "30%",
    margin: "1%",
  },

  itemName: {
    fontSize: 9,
    color: "black",
    textAlign: "center",
    marginTop: 5,
  },

  temperatureContainer: {
    marginTop: 5,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  iconContainer: {
    marginTop: 5,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    backgroundColor: "#737373",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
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

  loadingContainer: {
    marginTop: 20,
    marginBottom: 20,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
});
