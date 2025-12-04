import React, { useEffect, useState } from "react";
import { Button, Divider, Modal, ScrollView, Text, VStack } from "native-base";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { storeData } from "../../../functions/Storage";

export default function modalDevice(props) {
  const navigation = useNavigation();

  const [deviceId, setDeviceId] = useState(false);

  useEffect(() => {
    setDeviceId(props.data.id);
  }, [props.data]);

  const goToDeviceForm = async () => {
    await storeData(
      "@onlyonehitron-app-cache",
      JSON.stringify({ id: props.data.id })
    );
    await navigation.navigate("EditDeviceFormStackNavigator");
    props.closeModal();
  };

  return (
    <>
      <Modal
        isOpen={props.visible}
        onClose={() => props.closeModal()}
        avoidKeyboard
        justifyContent="center"
        bottom="4"
        size="xl"
      >
        <Modal.Content>
          <Modal.CloseButton />
          <Modal.Header>{props.data.name}</Modal.Header>
          <Modal.Body>
            <ScrollView>
              <Text>
                Nome: <Text>{props.data?.name}</Text>
              </Text>
              <Text>
                Mac address: <Text>{props.data?.mac_address}</Text>
              </Text>
              <Text>
                Status: <Text>{props.data?.device_state?.name}</Text>
              </Text>
              <Text>
                Tipo: <Text>{props.data?.device_type?.name}</Text>
              </Text>

              <Text>
                Data da criação: <Text>{props.data.created_at}</Text>
              </Text>
            </ScrollView>
          </Modal.Body>
          <Modal.Footer>
            <Button.Group space={2}>
              <Button
                leftIcon={
                  <MaterialIcons name={"close"} size={20} color="white" />
                }
                colorScheme="gray"
                onPress={() => {
                  props.closeModal();
                }}
              >
                Fechar
              </Button>
              <Button
                leftIcon={
                  <MaterialIcons name={"edit"} size={20} color="white" />
                }
                colorScheme="cyan"
                onPress={() => goToDeviceForm()}
              >
                Editar
              </Button>
            </Button.Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
    </>
  );
}
