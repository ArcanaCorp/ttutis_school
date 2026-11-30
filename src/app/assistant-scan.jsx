import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { ArrowLeft, ScanLine, ShieldCheck, Clock3, CheckCircle2, AlertTriangle, XCircle, Users, QrCode } from 'lucide-react-native';

import Screen from '../components/ui/Screen';
import TextApp from '../components/ui/TextApp';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { theme } from '../constants/theme';
import { DEMO_MODE } from '../context/StudentPortalContext';

const MOCK_STUDENTS = [
    { id: 'st-001', code: 'TTU-2027-0001', name: 'Alex Ramírez Soto', grade: '5.º Secundaria A' },
    { id: 'st-002', code: 'TTU-2027-0002', name: 'Valeria Mendoza Cruz', grade: '5.º Secundaria A' },
    { id: 'st-003', code: 'TTU-2027-0003', name: 'Mateo Flores Díaz', grade: '5.º Secundaria A' },
    { id: 'st-004', code: 'TTU-2027-0004', name: 'Camila Torres León', grade: '4.º Secundaria B' },
    { id: 'st-005', code: 'TTU-2027-0005', name: 'Santiago Paredes Ruiz', grade: '1.º Secundaria A' },
    { id: 'st-006', code: 'TTU-2027-0006', name: 'Luciana Castro Vega', grade: '3.º Primaria C' },
];

const TIME_PRESETS = [
    { id: 'PRESENT', label: '07:30', caption: 'Puntual', hour: 7, minute: 30, color: theme.colors.state.success },
    { id: 'LATE', label: '07:52', caption: 'Tarde', hour: 7, minute: 52, color: theme.colors.state.warning },
    { id: 'ABSENCE', label: '08:10', caption: 'Falta', hour: 8, minute: 10, color: theme.colors.state.error },
];

const STATUS = {
    PRESENT: { label: 'Ingreso puntual', color: theme.colors.state.success, background: '#EAF8EF', Icon: CheckCircle2 },
    LATE: { label: 'Ingreso tardío', color: theme.colors.state.warning, background: '#FFF7DF', Icon: AlertTriangle },
    ABSENCE: { label: 'Fuera del horario', color: theme.colors.state.error, background: '#FDECEC', Icon: XCircle },
};

function getScanDate(preset) {
    const date = new Date();
    date.setHours(preset.hour, preset.minute, 0, 0);
    return date;
}

export default function AssistantScanSimulation() {
    const router = useRouter();
    const [code, setCode] = useState('');
    const [selectedStudent, setSelectedStudent] = useState(MOCK_STUDENTS[0]);
    const [selectedTime, setSelectedTime] = useState(TIME_PRESETS[0]);
    const [history, setHistory] = useState([]);
    const [lastScan, setLastScan] = useState(null);
    const [error, setError] = useState('');

    const stats = useMemo(() => ({
        total: history.length,
        present: history.filter(item => item.status === 'PRESENT').length,
        late: history.filter(item => item.status === 'LATE').length,
        absence: history.filter(item => item.status === 'ABSENCE').length,
    }), [history]);

    const simulateScan = () => {
        const normalized = code.trim().toUpperCase();
        const student = MOCK_STUDENTS.find(item => item.code.toUpperCase() === normalized);
        if (!student) {
            setError('Código QR no reconocido. Prueba con uno de los códigos de demostración.');
            setLastScan(null);
            return;
        }

        const occurredAt = getScanDate(selectedTime);
        const record = {
            id: `scan-${Date.now()}-${history.length}`,
            student,
            status: selectedTime.id,
            occurredAt,
            time: selectedTime.label,
        };
        setHistory(current => [record, ...current]);
        setLastScan(record);
        setSelectedStudent(student);
        setError('');
        setCode('');
    };

    const chooseStudent = student => {
        setSelectedStudent(student);
        setCode(student.code);
        setError('');
    };

    const statusInfo = lastScan ? STATUS[lastScan.status] : null;

    if (!DEMO_MODE) {
        return (
            <Screen>
                <Stack.Screen options={{ headerShown: false }} />
                <View style={styles.blocked}>
                    <ShieldCheck size={38} color={theme.colors.state.warning} />
                    <TextApp size="lg" variant="bold">Disponible en modo demostración</TextApp>
                    <TextApp color={theme.colors.text.secondary} align="center">Esta pantalla utiliza estudiantes y registros ficticios. Activa el modo demo para realizar pruebas.</TextApp>
                    <Button fullWidth onPress={() => router.back()}>Volver al perfil</Button>
                </View>
            </Screen>
        );
    }

    return (
        <Screen>
            <Stack.Screen options={{ headerShown: false }} />

            <View style={styles.header}>
                <Pressable onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={22} color={theme.colors.text.primary} />
                </Pressable>
                <View style={{ flex: 1 }}>
                    <TextApp size="xl" variant="bold">Control de asistencia</TextApp>
                    <TextApp size="xs" color={theme.colors.text.secondary}>Panel de auxiliar · Puerta de ingreso</TextApp>
                </View>
                <View style={styles.liveBadge}><View style={styles.liveDot} /><TextApp size="xs" variant="semibold" color="#166534">DEMO</TextApp></View>
            </View>

            <View style={styles.schoolCard}>
                <View style={styles.schoolIcon}><ShieldCheck size={22} color={theme.colors.primary.foreground} /></View>
                <View style={{ flex: 1, gap: 2 }}>
                    <TextApp variant="semibold">Colegio Demo TTUTIS</TextApp>
                    <TextApp size="xs" color={theme.colors.text.secondary}>Auxiliar: María Fernanda Ruiz</TextApp>
                </View>
                <TextApp size="xs" color={theme.colors.text.secondary}>2027</TextApp>
            </View>

            <View style={styles.warning}>
                <AlertTriangle size={17} color="#946200" />
                <TextApp size="xs" color="#765300">Simulación local. No se usa la cámara ni se guardan datos en el servidor.</TextApp>
            </View>

            <View style={styles.scannerCard}>
                <View style={styles.scannerTitle}>
                    <View style={styles.scannerIcon}><QrCode size={19} color={theme.colors.primary.foreground} /></View>
                    <View style={{ flex: 1 }}>
                        <TextApp variant="semibold">Lector QR de ingreso</TextApp>
                        <TextApp size="xs" color={theme.colors.text.secondary}>Simula la lectura del carnet del alumno</TextApp>
                    </View>
                    <View style={styles.ready}><View style={styles.readyDot} /><TextApp size="xs" color={theme.colors.state.success}>Listo</TextApp></View>
                </View>

                <View style={styles.scanFrame}>
                    <View style={[styles.corner, styles.topLeft]} />
                    <View style={[styles.corner, styles.topRight]} />
                    <View style={[styles.corner, styles.bottomLeft]} />
                    <View style={[styles.corner, styles.bottomRight]} />
                    <View style={styles.qrIllustration}><QrCode size={74} color={theme.colors.text.secondary} strokeWidth={1.2} /></View>
                    <View style={styles.scanLine} />
                    <TextApp size="xs" color={theme.colors.text.secondary}>Centra el código QR dentro del marco</TextApp>
                </View>

                <TextApp size="sm" variant="semibold">Selecciona un resultado de prueba</TextApp>
                <View style={styles.timeOptions}>
                    {TIME_PRESETS.map(preset => {
                        const active = selectedTime.id === preset.id;
                        return (
                            <Pressable key={preset.id} onPress={() => setSelectedTime(preset)} style={[styles.timeOption, active && { borderColor: preset.color, backgroundColor: '#FFFFFF' }]}>
                                <TextApp variant="bold" color={preset.color}>{preset.label}</TextApp>
                                <TextApp size="xs" color={theme.colors.text.secondary}>{preset.caption}</TextApp>
                            </Pressable>
                        );
                    })}
                </View>

                <TextApp size="sm" variant="semibold">Código QR de prueba</TextApp>
                <Input value={code} onChangeText={value => { setCode(value); setError(''); }} placeholder="Ej. TTU-2027-0001" leftIcon={QrCode} autoCapitalize="characters" returnKeyType="go" onSubmitEditing={simulateScan} helperText="También puedes seleccionar un alumno de la lista." errorMessage={error} error={Boolean(error)} />
                <Button fullWidth size="lg" icon={ScanLine} onPress={simulateScan} disabled={!code.trim()}>Simular escaneo QR</Button>
            </View>

            <View style={styles.studentsSection}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionIcon}><Users size={18} color={theme.colors.text.secondary} /></View>
                    <View style={{ flex: 1 }}>
                        <TextApp variant="semibold">Alumnos de prueba</TextApp>
                        <TextApp size="xs" color={theme.colors.text.secondary}>Toca uno para cargar su código</TextApp>
                    </View>
                    <TextApp size="xs" color={theme.colors.text.secondary}>{MOCK_STUDENTS.length} alumnos</TextApp>
                </View>
                {MOCK_STUDENTS.map(student => (
                    <Pressable key={student.id} onPress={() => chooseStudent(student)} style={[styles.studentRow, selectedStudent.id === student.id && styles.studentSelected]}>
                        <View style={styles.studentAvatar}><TextApp variant="semibold" color={theme.colors.text.secondary}>{student.name.split(' ').slice(0, 2).map(part => part[0]).join('')}</TextApp></View>
                        <View style={{ flex: 1, gap: 2 }}>
                            <TextApp size="sm" variant="semibold">{student.name}</TextApp>
                            <TextApp size="xs" color={theme.colors.text.secondary}>{student.grade} · {student.code}</TextApp>
                        </View>
                        {selectedStudent.id === student.id && <CheckCircle2 size={19} color={theme.colors.state.success} />}
                    </Pressable>
                ))}
            </View>

            {lastScan && statusInfo && (
                <View style={[styles.resultCard, { backgroundColor: statusInfo.background }]}>
                    <View style={styles.resultHeader}>
                        <statusInfo.Icon size={23} color={statusInfo.color} />
                        <TextApp variant="bold" color={statusInfo.color}>{statusInfo.label}</TextApp>
                        <TextApp size="xs" color={statusInfo.color}>{lastScan.time}</TextApp>
                    </View>
                    <TextApp size="lg" variant="bold">{lastScan.student.name}</TextApp>
                    <TextApp size="xs" color={theme.colors.text.secondary}>{lastScan.student.code} · {lastScan.student.grade}</TextApp>
                    <TextApp size="xs" color={theme.colors.text.secondary}>Registro simulado correctamente · {lastScan.occurredAt.toLocaleDateString('es-PE')}</TextApp>
                </View>
            )}

            <View style={styles.historySection}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionIcon}><Clock3 size={18} color={theme.colors.text.secondary} /></View>
                    <View style={{ flex: 1 }}>
                        <TextApp variant="semibold">Resumen de la sesión</TextApp>
                        <TextApp size="xs" color={theme.colors.text.secondary}>Escaneos realizados en esta prueba</TextApp>
                    </View>
                    <TextApp size="sm" variant="bold">{stats.total}</TextApp>
                </View>
                <View style={styles.stats}>
                    <View style={styles.stat}><TextApp size="xl" variant="bold" color={theme.colors.state.success}>{stats.present}</TextApp><TextApp size="xs" color={theme.colors.text.secondary}>Puntuales</TextApp></View>
                    <View style={styles.stat}><TextApp size="xl" variant="bold" color={theme.colors.state.warning}>{stats.late}</TextApp><TextApp size="xs" color={theme.colors.text.secondary}>Tardanzas</TextApp></View>
                    <View style={styles.stat}><TextApp size="xl" variant="bold" color={theme.colors.state.error}>{stats.absence}</TextApp><TextApp size="xs" color={theme.colors.text.secondary}>Fuera de hora</TextApp></View>
                </View>
                {history.length === 0 ? (
                    <TextApp size="sm" color={theme.colors.text.secondary}>Todavía no hay escaneos. Selecciona un alumno y simula una lectura.</TextApp>
                ) : history.map(item => {
                    const itemStatus = STATUS[item.status];
                    return (
                        <View key={item.id} style={styles.historyRow}>
                            <View style={[styles.historyDot, { backgroundColor: itemStatus.color }]} />
                            <View style={{ flex: 1, gap: 2 }}>
                                <TextApp size="sm" variant="semibold">{item.student.name}</TextApp>
                                <TextApp size="xs" color={theme.colors.text.secondary}>{item.student.code} · {item.time}</TextApp>
                            </View>
                            <TextApp size="xs" variant="semibold" color={itemStatus.color}>{itemStatus.label}</TextApp>
                        </View>
                    );
                })}
                {history.length > 0 && <Button variant="outline" fullWidth onPress={() => { setHistory([]); setLastScan(null); }}>Limpiar historial de prueba</Button>}
            </View>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 22, paddingTop: 12 },
    backButton: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.colors.border.subtle },
    liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20, backgroundColor: '#EAF8EF' },
    liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#16A34A' },
    schoolCard: { marginHorizontal: 22, padding: 14, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.colors.border.subtle, flexDirection: 'row', alignItems: 'center', gap: 12 },
    schoolIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: theme.colors.primary.DEFAULT, alignItems: 'center', justifyContent: 'center' },
    warning: { marginHorizontal: 22, padding: 12, borderRadius: 12, backgroundColor: '#FFF7DF', flexDirection: 'row', alignItems: 'center', gap: 8 },
    scannerCard: { marginHorizontal: 22, padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.colors.border.subtle, gap: 14 },
    scannerTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    scannerIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: theme.colors.primary.DEFAULT, alignItems: 'center', justifyContent: 'center' },
    ready: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    readyDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: theme.colors.state.success },
    scanFrame: { height: 190, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', gap: 9, overflow: 'hidden' },
    qrIllustration: { width: 110, height: 110, borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
    scanLine: { position: 'absolute', top: '48%', left: '12%', right: '12%', height: 2, backgroundColor: theme.colors.primary.DEFAULT, opacity: 0.9 },
    corner: { position: 'absolute', width: 24, height: 24, borderColor: theme.colors.primary.DEFAULT },
    topLeft: { top: 12, left: 12, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
    topRight: { top: 12, right: 12, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
    bottomLeft: { bottom: 12, left: 12, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
    bottomRight: { bottom: 12, right: 12, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
    timeOptions: { flexDirection: 'row', gap: 8 },
    timeOption: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', gap: 3, borderWidth: 1, borderColor: theme.colors.border.subtle, backgroundColor: '#F8FAFC' },
    studentsSection: { marginHorizontal: 22, padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.colors.border.subtle, gap: 8 },
    sectionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
    sectionIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6' },
    studentRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
    studentSelected: { backgroundColor: '#F8FAFC', borderColor: theme.colors.primary.DEFAULT },
    studentAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
    resultCard: { marginHorizontal: 22, padding: 16, borderRadius: 16, gap: 7 },
    resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    historySection: { marginHorizontal: 22, padding: 16, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: theme.colors.border.subtle, gap: 12 },
    stats: { flexDirection: 'row', gap: 8 },
    stat: { flex: 1, padding: 12, borderRadius: 12, backgroundColor: '#F8FAFC', alignItems: 'center', gap: 2 },
    historyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, borderTopWidth: 1, borderTopColor: theme.colors.border.subtle },
    historyDot: { width: 9, height: 9, borderRadius: 5 },
    blocked: { flex: 1, padding: 28, alignItems: 'center', justifyContent: 'center', gap: 16 },
});
