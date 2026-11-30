import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { CalendarDays, AlertCircle } from 'lucide-react-native';
import Screen from '../../components/ui/Screen';
import TextApp from '../../components/ui/TextApp';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { theme } from '../../constants/theme';
import { useStudentPortal } from '../../context/StudentPortalContext';
import { getStudentAttendanceHistory, submitAttendanceJustification } from '../../services/portalService';
import { DEMO_MODE } from '../../context/StudentPortalContext';

const STATUS = {
    PRESENT: { label: 'Presente', color: theme.colors.state.success },
    LATE: { label: 'Tardanza', color: theme.colors.state.warning },
    ABSENCE: { label: 'Falta registrada', color: theme.colors.state.error },
};
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export default function AttendanceTab() {
    const { data, loading, error, refresh } = useStudentPortal();
    const [offset, setOffset] = useState(0);
    const [history, setHistory] = useState([]);
    const [date, setDate] = useState('');
    const [reason, setReason] = useState('');
    const [sending, setSending] = useState(false);
    const month = useMemo(() => { const value = new Date(); value.setDate(1); value.setMonth(value.getMonth() + offset); return value; }, [offset]);
    const studentId = data?.student?.id;
    const institutionId = data?.student?.institution_id;
    const canSubmitJustification = !DEMO_MODE && (data?.portalRole === 'STUDENT' || Boolean(data?.selectedChild?.permissions?.attendance));
    const fromDate = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-01`;
    const toDate = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()).padStart(2, '0')}`;

    useEffect(() => {
        if (DEMO_MODE) { setHistory(data?.attendance || []); return undefined; }
        let active = true;
        if (studentId) getStudentAttendanceHistory(studentId, fromDate, toDate)
            .then(rows => { if (active) setHistory(rows); })
            .catch(() => { if (active) setHistory([]); });
        return () => { active = false; };
    }, [studentId, fromDate, toDate, data?.attendance]);

    const filtered = history.filter(item => String(item.attendance_local_date || item.date || '').startsWith(fromDate.slice(0, 7)));
    const count = status => new Set(filtered.filter(item => item.attendance_status === status).map(item => item.attendance_local_date || item.date).filter(Boolean)).size;

    const submit = async () => {
        setSending(true);
        try {
            await submitAttendanceJustification(studentId, institutionId, date, reason);
            setReason('');
            Alert.alert('Solicitud enviada', 'El colegio revisará tu justificación.');
            await refresh();
        } catch (submitError) {
            Alert.alert('No se pudo enviar', submitError.message);
        } finally { setSending(false); }
    };

    return (
        <Screen>
            <View style={styles.header}>
                <TextApp size="2xl" variant="bold">Asistencia</TextApp>
                <TextApp size="xs" color={theme.colors.text.secondary}>Historial de entradas, salidas y puntualidad.</TextApp>
                {DEMO_MODE && <TextApp size="xs" color={theme.colors.state.warning}>Datos simulados · solo demostración</TextApp>}
            </View>
            {loading && <TextApp>Cargando asistencia...</TextApp>}
            {!!error && <TextApp color={theme.colors.state.error}>{error}</TextApp>}
            <View style={styles.month}>
                <TextApp size="lg" variant="semibold">{MONTHS[month.getMonth()]} {month.getFullYear()}</TextApp>
                <View style={styles.controls}>
                    <TextApp onPress={() => setOffset(value => value - 1)} color={theme.colors.primary.DEFAULT}>Anterior</TextApp>
                    <TextApp onPress={() => setOffset(0)} color={theme.colors.primary.DEFAULT}>Hoy</TextApp>
                    <TextApp onPress={() => setOffset(value => Math.min(0, value + 1))} color={theme.colors.primary.DEFAULT}>Siguiente</TextApp>
                </View>
            </View>
            <View style={styles.stats}>
                {[['Presentes', 'PRESENT'], ['Tardanzas', 'LATE'], ['Faltas', 'ABSENCE']].map(([label, status]) => (
                    <View key={status} style={styles.stat}>
                        <TextApp size="xl" variant="bold" color={STATUS[status].color}>{count(status)}</TextApp>
                        <TextApp size="xs" color={theme.colors.text.secondary}>{label}</TextApp>
                    </View>
                ))}
            </View>
            <View style={styles.notice}>
                <AlertCircle size={17} color={theme.colors.state.info} />
                <TextApp size="xs" color={theme.colors.text.secondary}>Un día sin evento no se considera automáticamente una falta. Solo se muestra como falta cuando el colegio registra ABSENCE.</TextApp>
            </View>
            {canSubmitJustification && studentId && (
                <View style={styles.justify}>
                    <TextApp variant="semibold">Enviar una justificación</TextApp>
                    <Input label="Fecha (AAAA-MM-DD)" value={date} onChangeText={setDate} placeholder="2027-03-15" />
                    <Input label="Motivo" value={reason} onChangeText={setReason} multiline numberOfLines={3} placeholder="Explica el motivo de la inasistencia..." />
                    <Button fullWidth loading={sending} disabled={!date || reason.trim().length < 5} onPress={submit}>Enviar a revisión</Button>
                    <TextApp size="xs" color={theme.colors.text.secondary}>La solicitud quedará pendiente hasta que el colegio la revise.</TextApp>
                </View>
            )}
            {!loading && filtered.length === 0
                ? <TextApp color={theme.colors.text.secondary}>No hay registros de asistencia para este mes.</TextApp>
                : <View style={styles.list}>{filtered.map(item => {
                    const config = STATUS[item.attendance_status] || { label: 'Evento sin clasificación', color: theme.colors.text.secondary };
                    return (
                        <View key={item.id} style={styles.event}>
                            <View style={styles.icon}><CalendarDays size={18} color={config.color} /></View>
                            <View style={{ flex: 1, gap: 4 }}>
                                <TextApp variant="semibold">{new Date((item.date || item.occurred_at).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-PE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</TextApp>
                                <TextApp size="xs" color={theme.colors.text.secondary}>{item.event_type === 'ENTRY' ? 'Ingreso' : item.event_type === 'EXIT' ? 'Salida' : item.event_type || 'Registro'} · {new Date(item.occurred_at).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</TextApp>
                                {item.record_type === 'JUSTIFICATION' ? <TextApp size="xs" color={theme.colors.state.warning}>Solicitud: {item.justification_status} · {item.justification_notes || ''}</TextApp> : null}
                            </View>
                            <TextApp size="xs" variant="semibold" color={config.color}>{config.label}</TextApp>
                        </View>
                    );
                })}</View>}
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { paddingHorizontal: 22, paddingTop: 22, gap: 4 },
    month: { paddingHorizontal: 22, gap: 12 },
    controls: { flexDirection: 'row', justifyContent: 'space-between' },
    stats: { flexDirection: 'row', gap: 10, paddingHorizontal: 22 },
    stat: { flex: 1, padding: 14, borderRadius: 14, backgroundColor: '#F5F6F8', gap: 3 },
    justify: { marginHorizontal: 22, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border.subtle, gap: 10 },
    notice: { marginHorizontal: 22, padding: 12, borderRadius: 12, backgroundColor: '#EEF6FF', flexDirection: 'row', gap: 8, alignItems: 'center' },
    list: { paddingHorizontal: 22, gap: 10 },
    event: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: theme.colors.border.subtle, flexDirection: 'row', gap: 10, alignItems: 'center' },
    icon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#F5F6F8', alignItems: 'center', justifyContent: 'center' },
});
