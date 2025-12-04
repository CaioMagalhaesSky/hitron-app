import { useState } from 'react'
import { View, Text, ScrollView, Button, FormControl, Input, useToast, HStack, Spinner } from 'native-base'
import { Alert, Image, StyleSheet, TouchableOpacity } from 'react-native'
import { MaterialIcons } from '@expo/vector-icons'
import { useNavigation } from "@react-navigation/native"

import ImageHelper from '../../../assets/images/join.png'
import { DefaultToast } from '../../../components/CustomToast'
import Checkbox from 'expo-checkbox'
import axios from 'axios'
import { endPoint } from '../../../constants/default'

export default function ForgotPassword(props) {
    const navigation = useNavigation()

    const [step, setStep] = useState(false)
    const [formData, setData] = useState({})
    const [loadingForm, setLoadingForm] = useState(false)

    const requestCode = async () => {
        setLoadingForm(true)

        try {
            await axios.post(`${endPoint}/api/v1/auth/password/recovery`, {
                email: formData.email
            })

            setStep('renderSuccess')

        } catch (error) {
            console.log(error)
        }

        setLoadingForm(false)
    }

    const changePass = async () => {
        setLoadingForm(true)

        try {
            axios.post(`${endPoint}/api/v1/auth/password/reset`, {
                email: formData.email,
                password: formData.password,
                password_confirmation: formData.password_confirmation,
                code: formData.code
            })

            Alert.alert(
                'Senha alterada',
                'Sua senha foi alterada com sucesso, você já pode efetuar o login',
                [{ text: 'Voltar para o login', onPress: () => navigation.navigate('LoginScreen') },]
            )
        } catch (error) {
            console.log(error)
        }

        setLoadingForm(false)
    }

    const renderHelper = () => {
        return (
            <>
                <View style={styles.noDataCard} >
                    <Text color={'black'} fontWeight={'bold'} textAlign={'center'} fontSize={14}>Informe o endereço de e-mail abaixo para recuperar a senha</Text>


                    <FormControl isRequired mt={"8"}>
                        <FormControl.Label _text={{ bold: true, color: 'black' }}>
                            E-mail
                        </FormControl.Label>

                        <Input height={12} color={'black'} placeholder="Informe o endereço de e-mail cadastrado" onChangeText={value => setData({
                            ...formData,
                            email: value
                        })} />
                    </FormControl>

                    <Button
                        mt={"5"}
                        colorScheme="red"
                        height={12}
                        onPress={() => requestCode()}
                        disabled={loadingForm}
                    >
                        {loadingForm
                            ? <Spinner
                                color="white"
                                size="sm"
                            />
                            : <> RECUPERAR SENHA</>
                        }
                    </Button>
                </View>
            </>
        )
    }

    const renderSuccess = () => {
        return (
            <>
                <View style={styles.noDataCard} bg={'gray.700'}>
                    <View style={styles.noDataContainer} >
                        <Image source={ImageHelper} style={styles.noDataImage} />
                    </View>

                    <View style={styles.noDataTitleContainer}>
                        <Text color={'white'} fontWeight={'bold'} fontSize={15}>
                            Código de recuperação enviado
                        </Text>

                        <Text color={'white'} fontWeight={'400'} fontSize={13} textAlign={'center'} mt="1">
                            Enviamos para seu e-mail {`\n`} um código de recuperação, após receber o código {`\n`} selecione a opção abaixo.
                        </Text>
                    </View>
                </View>

                <View style={styles.noDataCard} >
                    <Button
                        colorScheme="tertiary"
                        height={12}
                        onPress={() => setStep('formChangePass')}
                    >
                        RECEBI O CÓDIGO
                    </Button>
                </View>
            </>
        )
    }

    const formChangePass = () => {
        return (
            <>
                <View style={styles.noDataCard} >
                    <FormControl isRequired mt={"2"}>
                        <FormControl.Label _text={{ bold: true, color: 'black' }}>
                            E-mail
                        </FormControl.Label>

                        <Input
                            value={formData.email}
                            _readOnly={true}
                            disabled={true}
                            height={12}
                            color={'black'}
                            placeholder="Informe o endereço de e-mail cadastrado"
                            onChangeText={value => setData({
                                ...formData,
                                email: value
                            })} />
                    </FormControl>


                    <FormControl isRequired mt={"5"}>
                        <FormControl.Label _text={{ bold: true, color: 'black' }}>
                            Nova senha
                        </FormControl.Label>

                        <Input type='password' height={12} color={'black'} placeholder="Informe uma nova senha" onChangeText={value => setData({
                            ...formData,
                            password: value
                        })} />
                    </FormControl>

                    <FormControl isRequired mt={"5"}>
                        <FormControl.Label _text={{ bold: true, color: 'black' }}>
                            Repetir nova senha
                        </FormControl.Label>

                        <Input type='password' height={12} color={'black'} placeholder="Informe a senha novamente" onChangeText={value => setData({
                            ...formData,
                            password_confirmation: value
                        })} />
                    </FormControl>

                    <FormControl isRequired mt={"5"}>
                        <FormControl.Label _text={{ bold: true, color: 'black' }}>
                            Código
                        </FormControl.Label>

                        <Input height={12} color={'black'} placeholder="Informe o código recebido por e-mail" onChangeText={value => setData({
                            ...formData,
                            code: value
                        })} />
                    </FormControl>

                    <Button
                        mt={"5"}
                        colorScheme="red"
                        height={12}
                        onPress={() => changePass()}
                        disabled={loadingForm}
                    >
                        {loadingForm
                            ? <Spinner
                                color="white"
                                size="sm"
                            />
                            : <> ALTERAR SENHA</>
                        }
                    </Button>
                </View>
            </>
        )
    }

    const renderForm = () => {
        switch (step) {
            default:
                return renderHelper()

            case 'renderSuccess':
                return renderSuccess()

            case 'formChangePass':
                return formChangePass()
        }
    }

    return (
        <View style={{ flex: 1, marginTop: 50 }}>
            <View bg="white" style={styles.header}>
                <View style={styles.headerBack}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.navigate('LoginScreen')}>
                        <MaterialIcons name='chevron-left' size={20} color={'black'} />
                        <Text color={'black'}>
                            Voltar
                        </Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.headerTitle}>
                    <Text style={styles.pageTitle}>
                        Recuperar senha
                    </Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={{ flexGrow: 1 }} bg="white" style={styles.scroll}>

                {renderForm()}

            </ScrollView>
        </View>
    )
}


const styles = StyleSheet.create({
    scroll: {

    },

    header: {
        height: 60,
        disabled: 'flex',
        flexDirection: 'row'
    },

    headerBack: {
        width: '20%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },

    backBtn: {
        alignItems: 'center',
        display: 'flex',
        flexDirection: 'row',
    },

    headerTitle: {
        width: '60%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },

    headerHelper: {
        width: '20%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },

    pageTitle: {
        color: 'black',
        fontWeight: 'bold',
        fontSize: 18
    },

    noDataContainer: {
        height: 350,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    },

    noDataImage: {
        resizeMode: 'contain',
        width: 250,
    },

    noDataCard: {
        margin: 20,
        marginTop: 50,
        borderRadius: 20
    },

    noDataTitleContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 30
    },

    checkContainer: {
        display: 'flex'
    },

    checkboxContainer: {
        flexDirection: 'row',
        width: '100%'
    },

    checkbox: {
        alignSelf: 'center',
    },
    label: {
        margin: 8,
    },
})