import { Alert, CloseIcon, HStack, IconButton, Text, View, VStack } from "native-base"
import { StyleSheet } from "react-native"

export const DefaultToast = (props) => {

    return (
        <View style={styles.toastContainer}>
            <Alert maxWidth="100%" alignSelf="center" flexDirection="row" status={props.status ? props.status : "info"} variant={props.variant} >
                <VStack space={1} flexShrink={1} w="100%">
                    <HStack flexShrink={1} alignItems="center" justifyContent="space-between">
                        <HStack space={2} flexShrink={1} alignItems="center">
                            <Alert.Icon />
                            <Text fontSize="md" fontWeight="medium" flexShrink={1} color={props.variant === "solid" ? "lightText" : props.variant !== "outline" ? "darkText" : null}>
                                {props.title}
                            </Text>
                        </HStack>
                        {/* {props.isClosable ? <IconButton variant="unstyled" icon={<CloseIcon size="3" />} _icon={{
                            color: props.variant === "solid" ? "lightText" : "darkText"
                        }} onPress={() => toast.close(id)} /> : null} */}
                    </HStack>
                    <Text px="6" color={props.variant === "solid" ? "lightText" : props.variant !== "outline" ? "darkText" : null}>
                        {props.description}
                    </Text>
                </VStack>
            </Alert>
        </View>
    )
}

const styles = StyleSheet.create({

    toastContainer: {
        marginLeft: 20,
        marginRight: 20
    }
})