import { useContext, useEffect, useState } from "react";
import {
  Center,
  Box,
  Spinner,
  VStack,
  HStack,
  FormControl,
  Input,
  Link,
  Button,
  Text,
  View,
} from "native-base";
import { Alert, Image } from "react-native";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";

import { endPoint, version } from "../../../constants/default";
import { getData, storeData } from "../../../functions/Storage";
import AuthContext from "../../../context/Auth";

import Logo from "./../../../assets/images/hitron.png";

export default function Login(props) {
  const { loginUser } = useContext(AuthContext);
  const navigation = useNavigation();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submitLogin = async (check) => {
    var errors = 0;

    if (!email) {
      errors++;
    }
    if (!password) {
      errors++;
    }

    if (errors > 0) {
      Alert.alert(
        "Não foi possível efetuar login",
        "Verifique os campos de e-mail e senha e tente novamente",
        [{ text: "Fechar", style: "cancel" }]
      );
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(endPoint + "/api/v1/auth/login", {
        email: email,
        password: password,
      });
      await storeData(
        "@onlyonehitron-credentials",
        JSON.stringify({
          email: email,
          password: password,
        })
      );

      await storeData(
        "@onlyonehitron-userdata",
        JSON.stringify(response.data.user)
      );
      await storeData(
        "@onlyonehitron-token",
        response.data.authorization.token
      );

      setTimeout(() => {
        loginUser(
          response.data.authorization.token,
          JSON.stringify(response.data.user)
        );
      }, 1000);
    } catch (error) {
      setLoading(false);

      Alert.alert(
        "Não foi possível efetuar login",
        "Verifique os campos de e-mail e senha e tente novamente",
        [{ text: "Fechar", style: "cancel" }]
      );
    }
  };

  return (
    <View
      style={{
        borderWidth: 1,
        minHeight: "100%",
      }}
    >
      <Center w="100%">
        <Box safeArea p="2" py="8" w="90%" maxW="350">
          <View
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Image
              style={{
                resizeMode: "contain",
                height: 100,
                width: 220,
              }}
              source={Logo}
            />
          </View>

          <VStack space={3} mt="5">
            <FormControl>
              <FormControl.Label _text={{ color: "black" }}>
                Email
              </FormControl.Label>
              <Input
                style={{ color: "black" }}
                placeholder="Informe seu endereço de e-mail"
                value={email}
                onChangeText={(value) => setEmail(value)}
              />
            </FormControl>

            <FormControl>
              <FormControl.Label _text={{ color: "black" }}>
                Senha
              </FormControl.Label>

              <Input
                style={{ color: "black" }}
                type="password"
                placeholder="Informe sua senha"
                onChangeText={(value) => setPassword(value)}
                value={password}
              />

              <Link
                _text={{
                  fontSize: "sm",
                  fontWeight: "700",
                  color: "red.500",
                }}
                alignSelf="flex-end"
                mt="1"
                onPress={() => navigation.navigate("ForgotPasswordScreen")}
              >
                Esqueceu a senha?
              </Link>
            </FormControl>

            <Button
              mt="2"
              colorScheme="red"
              disabled={loading}
              onPress={() => submitLogin()}
            >
              {loading ? (
                <Spinner
                  color="white"
                  accessibilityLabel="Loading posts"
                  size="sm"
                />
              ) : (
                <>ENTRAR</>
              )}
            </Button>

            <HStack mt="6" justifyContent="center">
              <Text fontSize="sm" color="black">
                Ainda não tem cadastro?{" "}
              </Text>

              <Link
                _text={{
                  color: "red.500",
                  fontWeight: "700",
                  fontSize: "sm",
                }}
                onPress={() => navigation.navigate("RegisterScreen")}
              >
                Clique aqui
              </Link>
            </HStack>
          </VStack>

          <View
            style={{
              marginTop: 50,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text fontSize="xs" color="red.500">
              Hitron © <Text fontSize="2xs">v{version}</Text>
            </Text>
            <Text fontSize="2xs">Todos os direitos reservados.</Text>
          </View>
        </Box>
      </Center>
    </View>
  );
}
