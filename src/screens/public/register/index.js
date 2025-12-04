import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Button,
  FormControl,
  Input,
  useToast,
  HStack,
  Spinner,
} from "native-base";
import { Alert, Image, StyleSheet, TouchableOpacity } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

import ImageHelper from "../../../assets/images/team_up.png";
import { DefaultToast } from "../../../components/CustomToast";
import Checkbox from "expo-checkbox";
import axios from "axios";
import { endPoint } from "../../../constants/default";

export default function Register(props) {
  const navigation = useNavigation();
  const toast = useToast();

  const [step, setStep] = useState(false);
  const [terms, setTerms] = useState(false);
  const [formData, setData] = useState({});
  const [loadingForm, setLoadingForm] = useState(false);

  const validate = () => {
    if (formData.email === undefined) {
      return false;
    } else if (formData.email.length < 3) {
      return false;
    }

    if (formData.name === undefined) {
      return false;
    } else if (formData.name.length < 3) {
      return false;
    }

    if (formData.password === undefined) {
      return false;
    } else if (formData.password.length < 3) {
      return false;
    }

    if (formData.password_confirmation === undefined) {
      return false;
    } else if (formData.password_confirmation.length < 3) {
      return false;
    }

    if (formData.password !== formData.password_confirmation) {
      return false;
    }

    return true;
  };

  const validateForm = () => {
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
    try {
      const response = await axios.post(endPoint + "/api/v1/auth/check_email", {
        email: formData.email,
      });

      if (!response.data) {
        setStep("terms");
      } else {
        if (response.data === "Pending") {
          Alert.alert(
            "Seu cadastro já foi efetuado",
            "Você receberá um novo email para ativação",
            [
              {
                text: "Ativar conta",
                onPress: () => resendCode(),
              },
            ]
          );
        }
      }
    } catch (error) {
      console.log(error.response);
    }
  };

  const resendCode = async () => {
    setStep("requestCode");

    try {
      await axios.post(endPoint + "/api/v1/auth/resend_code", {
        email: formData.email,
      });
    } catch (error) {
      console.log(error.response);
    }
  };

  const renderForm = () => {
    return (
      <>
        <View style={styles.noDataCard}>
          <FormControl isRequired>
            <FormControl.Label _text={{ bold: true, color: "black" }}>
              Nome completo
            </FormControl.Label>

            <Input
              height={12}
              color={"black"}
              placeholder="Informe seu nome completo"
              onChangeText={(value) =>
                setData({
                  ...formData,
                  name: value,
                })
              }
            />
          </FormControl>

          <FormControl isRequired mt="5">
            <FormControl.Label _text={{ bold: true, color: "black" }}>
              E-mail
            </FormControl.Label>

            <Input
              height={12}
              color={"black"}
              placeholder="Informe seu e-mail"
              onChangeText={(value) =>
                setData({
                  ...formData,
                  email: value,
                })
              }
            />
          </FormControl>

          <FormControl isRequired mt="5">
            <FormControl.Label _text={{ bold: true, color: "black" }}>
              Senha
            </FormControl.Label>

            <Input
              height={12}
              type="password"
              color={"black"}
              placeholder="Informe uma senha segura"
              onChangeText={(value) =>
                setData({
                  ...formData,
                  password: value,
                })
              }
            />
          </FormControl>

          <FormControl isRequired mt="5">
            <FormControl.Label _text={{ bold: true, color: "black" }}>
              Confirmar senha
            </FormControl.Label>

            <Input
              height={12}
              type="password"
              color={"black"}
              placeholder="Informe uma senha segura"
              onChangeText={(value) =>
                setData({
                  ...formData,
                  password_confirmation: value,
                })
              }
            />
          </FormControl>

          <Button
            mt="5"
            colorScheme="red"
            height={12}
            onPress={() => validateForm()}
          >
            Próximo
          </Button>
        </View>
      </>
    );
  };

  const renderHelper = () => {
    return (
      <>
        <View style={styles.noDataCard} bg={"gray.300"}>
          <View style={styles.noDataContainer}>
            <Image source={ImageHelper} style={styles.noDataImage} />
          </View>

          <View style={styles.noDataTitleContainer}>
            <Text color={"black"} fontWeight={"bold"} fontSize={15}>
              Olá, seja bem-vindo
            </Text>

            <Text
              color={"black"}
              fontWeight={"600"}
              fontSize={13}
              textAlign={"center"}
              mt="1"
            >
              Para fazer o seu cadastro {`\n`} vamos precisar coletar algumas
              informações. {`\n`} {`\n`} Vamos começar?
            </Text>
          </View>
        </View>

        <View style={styles.noDataCard}>
          <Button
            colorScheme="red"
            height={16}
            onPress={() => setStep("form")}
            style={{ fontWeight: "bold" }}
          >
            INICIAR
          </Button>
        </View>
      </>
    );
  };

  const validateTerms = () => {
    if (!terms) {
      Alert.alert(
        "Não foi possível enviar cadastro",
        "É necessário aceitar as políticas para continuar",
        [{ text: "Fechar", style: "cancel" }]
      );
    } else {
      sendRegister();
    }
  };

  const sendRegister = async () => {
    setLoadingForm(true);
    try {
      await axios.post(`${endPoint}/api/v1/auth/register`, {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        regulation: terms,
      });

      setStep("requestCode");
    } catch (error) {
      console.log(error.response);
    }
    setLoadingForm(false);
  };

  const renderTerms = () => {
    return (
      <>
        <View style={styles.noDataCard}>
          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={18}
          >
            Política de dados e privacidade
          </Text>

          <Text color={"black"} mt="5">
            Esta política de privacidade aplica-se unicamente as informações
            coletadas por esta aplicação. Ele irá notificá-lo sobre o seguinte:
            O que as informações de identificação pessoal são coletadas de voce
            através do site, como é usado e com quem pode ser compartilhado.
            Quais opções estão disponíveis para você em relação ao uso de seus
            dados. Os procedimentos de segurança em vigor para proteger o uso
            incorreto de suas informações. Como você pode corrigir quaisquer
            imprecisões nas informações.
          </Text>

          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={16}
            mt="5"
          >
            Coleta, uso e compartilhamento de informações
          </Text>

          <Text color={"black"} mt="5">
            Nós somos os únicos proprietários das informações coletadas nesse
            site. Nós só temos acesso a coletar informações que você
            voluntariamente nos fornece através de e-mail ou outro contato
            direto de você. Não iremos vender ou alugar essa informação a
            ninguém. Usaremos suas informações para responder a você, com
            relação ao motivo pelo qual você nos contatou. Não compartilharemos
            suas informações com terceiros fora da nossa organização, exceto
            quando necessário para atender o seu pedido. Por Ex. para enviar um
            pedido. A menos que você nos peça para não, podemos entrar em
            contato com você por e-mail no futuro para falar sobre promoções,
            novos produtos ou serviços, ou mudanças nesta política de
            privacidade.
          </Text>

          <Text color={"black"} mt="5">
            Seu acesso e controle sobre informações Você pode sair de qualquer
            contato futuro de nós a qualquer momento. Você pode fazer o seguinte
            a qualquer momento contactando-nos através do endereço de e-mail ou
            número de telefone fornecido em nosso site: Veja quais os dados que
            temos sobre você, se houver. Mude / corrija todos os dados que temos
            sobre você. Deixe-nos eliminar todos os dados que temos sobre você.
            Expresse qualquer preocupação que você tem sobre o uso de seus
            dados.
          </Text>

          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={16}
            mt="5"
          >
            Segurança
          </Text>

          <Text color={"black"} mt="5">
            Tomamos precauções para proteger suas informações. Quando você envia
            informações confidenciais através do site, suas informações estão
            protegidas tanto online quanto offline. Onde quer que nós coletem
            informações confidenciais (como dados do cartão de crédito), essas
            informações são criptografadas e transmitidas de forma segura. Você
            pode verificar isso procurando um ícone de bloqueio fechado na parte
            inferior do seu navegador da Web ou procurando "https" no início do
            endereço da página da web. Enquanto usamos criptografia para
            proteger informações confidenciais transmitidas on-line, também
            protegemos suas informações off-line. Somente os funcionários que
            precisam de informações para realizar um trabalho espeífico (por
            exemplo, cobrança ou serviço ao cliente) temos acesso a informações
            de identificação pessoal. Os computadores / servidores nos quais
            armazenamos informações de identificação pessoal são mantidos em um
            ambiente seguro.
          </Text>

          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={16}
            mt="5"
          >
            Registro
          </Text>

          <Text color={"black"} mt="5">
            Para usar este site, um usuário deve primeiro preencher o formulário
            de inscrição. Durante o registro, um usuário é obrigado a fornecer
            certas informações (como nome e endereço de e-mail). Estas
            informações serão usadas para entrar em contato com você sobre os
            produtos / serviços em nosso site no qual você expressou interesse.
            Em seu formulário de cadastro, você também pode fornecer informações
            demográficas (como gênero ou idade) sobre você, mas não é
            necessária.
          </Text>

          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={16}
            mt="5"
          >
            Pedidos
          </Text>

          <Text color={"black"} mt="5">
            Solicitamos informações de você no nosso formulário de pedido. Para
            comprar de nós, você deve fornecer informações de contato (como nome
            e endereço de entrega) e informações financeiras (como número de
            cartão de crédito, data de validade). Estas informações serão usadas
            para fins de cobrança e para preencher seus pedidos. Se tivermos
            problemas para processar um pedido, usaremos essas informações para
            entrar em contato.
          </Text>

          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={16}
            mt="5"
          >
            Cookies
          </Text>

          <Text color={"black"} mt="5">
            Utilizamos "cookies" neste site. Um cookie é um dado armazenado no
            disco rígido de um visitante do site para nos ajudar a melhorar seu
            acesso ao nosso site e identificar os visitantes repetidos em nosso
            site. Por exemplo, quando usamos um cookie para identificá-lo, você
            não precisaria logar uma senha mais de uma vez, economizando tempo
            enquanto estiver em nosso site. Os cookies também podem nos permitir
            rastrear e direcionar os interesses de nossos usuários para melhorar
            a experiência em nosso site. O uso de um cookie não está de modo
            algum vinculado a nenhuma informação de identificação pessoal em
            nosso site.
          </Text>

          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={16}
            mt="5"
          >
            Atualizações
          </Text>

          <Text color={"black"} mt="5">
            Nossa Política de Privacidade pode mudar de tempos em tempos e todas
            as atualizações serão publicadas nesta página. Se voce acha que não
            estamos cumprindo essa política de privacidade, entre em contato
            conosco imediatamente por telefone em +55 (11) 3903-1017 ou via
            email contato@onlyonesistemas.ind.br
          </Text>

          <View mt={"5"}>
            <FormControl isRequired mt="2">
              <HStack space={6}>
                <View style={styles.checkContainer}>
                  <TouchableOpacity
                    style={styles.checkboxContainer}
                    onPress={() => setTerms(!terms)}
                  >
                    <Checkbox
                      value={terms}
                      onValueChange={() => setTerms(!terms)}
                      style={styles.checkbox}
                    />

                    <Text style={styles.label} color={"black"}>
                      Li e concordo com as políticas de uso de dados e
                      privacidade
                    </Text>
                  </TouchableOpacity>
                </View>
              </HStack>
            </FormControl>

            <Button
              mt={"5"}
              colorScheme="red"
              height={12}
              onPress={() => validateTerms()}
              disabled={loadingForm}
            >
              {loadingForm ? (
                <Spinner
                  color="white"
                  accessibilityLabel="Loading posts"
                  size="sm"
                />
              ) : (
                <> ENVIAR </>
              )}
            </Button>
          </View>
        </View>
      </>
    );
  };

  const activationAccount = async () => {
    setLoadingForm(true);

    try {
      const response = await axios.post(`${endPoint}/api/v1/auth/activate`, {
        email: formData.email,
        code: formData.code,
      });

      Alert.alert("Cadastro ativado", "Você já pode efetuar o login", [
        {
          text: "Voltar para o login",
          onPress: () => navigation.navigate("LoginScreen"),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Não foi possível ativar cadastro",
        "Código inválido, verifique as informações e tente novamente",
        [{ text: "Fechar", style: "cancel" }]
      );
    }

    setLoadingForm(false);
  };

  const renderRequestCode = () => {
    return (
      <>
        <View style={styles.noDataCard}>
          <Text
            color={"black"}
            fontWeight={"bold"}
            textAlign={"center"}
            fontSize={18}
          >
            Ativar conta
          </Text>

          <Text color={"black"} mt="5" textAlign={"center"}>
            Enviamos para seu e-mail um código de verificação.
          </Text>

          <Text color={"black"} mt="5" textAlign={"center"}>
            Informe o código abaixo para ativarmos a sua conta!
          </Text>

          <FormControl isRequired mt={"8"}>
            <FormControl.Label _text={{ bold: true, color: "black" }}>
              Código de ativação
            </FormControl.Label>

            <Input
              height={12}
              color={"black"}
              placeholder="Informe o código enviado por e-mail"
              onChangeText={(value) =>
                setData({
                  ...formData,
                  code: value,
                })
              }
            />
          </FormControl>

          <Button
            mt={"5"}
            colorScheme="red"
            height={12}
            onPress={() => activationAccount()}
            disabled={loadingForm}
          >
            {loadingForm ? (
              <Spinner color="white" size="sm" />
            ) : (
              <> ATIVAR CADASTRO </>
            )}
          </Button>
        </View>
      </>
    );
  };

  const renderRegister = () => {
    switch (step) {
      default:
        return renderHelper();

      case "terms":
        return renderTerms();

      case "form":
        return renderForm();

      case "requestCode":
        return renderRequestCode();
    }
  };

  const backPage = () => {
    switch (step) {
      default:
        return navigation.navigate("LoginScreen");

      case "terms":
        return setStep("form");

      case "form":
        return setStep(false);
    }
  };

  return (
    <View style={{ flex: 1, marginTop: 50 }}>
      <View bg="white" style={styles.header}>
        <View style={styles.headerBack}>
          <TouchableOpacity style={styles.backBtn} onPress={() => backPage()}>
            <MaterialIcons name="chevron-left" size={20} color={"black"} />
            <Text color={"black"}>Voltar</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerTitle}>
          <Text style={styles.pageTitle}>Cadastro</Text>
        </View>

        <View style={styles.headerHelper}></View>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        bg="white"
        style={styles.scroll}
      >
        {renderRegister()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {},

  header: {
    height: 60,
    disabled: "flex",
    flexDirection: "row",
  },

  headerBack: {
    width: "20%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  backBtn: {
    alignItems: "center",
    display: "flex",
    flexDirection: "row",
  },

  headerTitle: {
    width: "60%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  headerHelper: {
    width: "20%",
    height: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  pageTitle: {
    color: "black",
    fontWeight: "bold",
    fontSize: 18,
  },

  noDataContainer: {
    height: 350,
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
