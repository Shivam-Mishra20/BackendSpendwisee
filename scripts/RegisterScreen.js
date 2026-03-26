// src/screens/Auth/RegisterScreen.js  (add to Expo project)
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleRegister = async () => {
    if (!name.trim())  { Alert.alert('Error', 'Please enter your name.'); return; }
    if (!email.trim()) { Alert.alert('Error', 'Please enter your email.'); return; }
    if (password.length < 8) { Alert.alert('Error', 'Password must be at least 8 characters.'); return; }
    if (password !== confirm)  { Alert.alert('Error', 'Passwords do not match.'); return; }

    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (e) {
      Alert.alert('Registration Failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={S.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={S.scroll} keyboardShouldPersistTaps="handled">
          <View style={S.logoWrap}>
            <Text style={S.logoIcon}>₹</Text>
            <Text style={S.logoName}>SpendWise</Text>
            <Text style={S.logoSub}>Create your account</Text>
          </View>

          <View style={S.card}>
            <Text style={S.cardTitle}>Get started</Text>

            {[
              { label: 'Full Name',        value: name,     set: setName,     type: 'default',       placeholder: 'Rahul Sharma' },
              { label: 'Email',            value: email,    set: setEmail,    type: 'email-address',  placeholder: 'you@example.com' },
            ].map(({ label, value, set, type, placeholder }) => (
              <View key={label}>
                <Text style={S.label}>{label}</Text>
                <TextInput
                  style={S.input}
                  value={value}
                  onChangeText={set}
                  keyboardType={type}
                  autoCapitalize={type === 'default' ? 'words' : 'none'}
                  autoCorrect={false}
                  placeholder={placeholder}
                  placeholderTextColor="#454560"
                />
              </View>
            ))}

            <Text style={S.label}>Password</Text>
            <View style={S.inputRow}>
              <TextInput
                style={[S.input, { flex: 1, marginBottom: 0 }]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                placeholder="Min. 8 chars, 1 uppercase, 1 number"
                placeholderTextColor="#454560"
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={S.eyeBtn}>
                <Text style={S.eyeTxt}>{showPass ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={S.label}>Confirm Password</Text>
            <TextInput
              style={[S.input, confirm && password !== confirm && { borderColor: '#FF5A7A' }]}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry={!showPass}
              placeholder="Re-enter password"
              placeholderTextColor="#454560"
            />

            <TouchableOpacity
              style={[S.btn, loading && { opacity: 0.6 }]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#FFF" />
                : <Text style={S.btnTxt}>Create Account</Text>
              }
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={S.switchRow}>
              <Text style={S.switchTxt}>
                Already have an account? <Text style={S.switchLink}>Log In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const S = StyleSheet.create({
  root:      { flex: 1, backgroundColor: '#07070E' },
  scroll:    { flexGrow: 1, justifyContent: 'center', padding: 20 },
  logoWrap:  { alignItems: 'center', marginBottom: 32 },
  logoIcon:  { fontSize: 48, color: '#4F6EF7', fontWeight: '800' },
  logoName:  { fontSize: 28, fontWeight: '800', color: '#E8E8FF', letterSpacing: -0.5, marginTop: 4 },
  logoSub:   { fontSize: 13, color: '#454560', marginTop: 4 },
  card:      { backgroundColor: '#111120', borderRadius: 20, padding: 24, borderWidth: 1, borderColor: '#222238' },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#E8E8FF', marginBottom: 20 },
  label:     { fontSize: 12, fontWeight: '600', color: '#9090B8', marginBottom: 6, letterSpacing: 0.5 },
  input:     {
    backgroundColor: '#07070E', borderRadius: 12, borderWidth: 1, borderColor: '#222238',
    color: '#E8E8FF', fontSize: 15, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16,
  },
  inputRow:  { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  eyeBtn:    { paddingHorizontal: 14 },
  eyeTxt:    { color: '#4F6EF7', fontSize: 13, fontWeight: '600' },
  btn: {
    backgroundColor: '#4F6EF7', borderRadius: 14, paddingVertical: 15,
    alignItems: 'center', marginTop: 8,
  },
  btnTxt:    { color: '#FFF', fontSize: 16, fontWeight: '700' },
  switchRow: { alignItems: 'center', marginTop: 16 },
  switchTxt: { color: '#9090B8', fontSize: 13 },
  switchLink:{ color: '#4F6EF7', fontWeight: '700' },
});
