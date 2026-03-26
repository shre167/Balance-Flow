import React, { useState } from 'react';
import { useData, Task } from '../contexts/DataContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Plus, Edit2, Trash2, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export function AddTaskPage() {
  const { tasks, addTask, updateTask, deleteTask } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [generalNotes, setGeneralNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [tempNotes, setTempNotes] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    deadline: '',
    priority: 'Medium' as 'High' | 'Medium' | 'Low',
    status: 'Not Started' as 'Not Started' | 'In Progress' | 'Completed',
    subtitle: '',
    stressImpact: 'Medium' as 'Low' | 'Medium' | 'High'
  });

  // Load general notes from localStorage
  React.useEffect(() => {
    const savedNotes = localStorage.getItem('balanceflow_general_notes');
    if (savedNotes) {
      setGeneralNotes(savedNotes);
    }
  }, []);

  // Start editing notes
  const handleEditNotes = () => {
    setTempNotes(generalNotes);
    setIsEditingNotes(true);
  };

  // Save notes to localStorage
  const handleSaveNotes = () => {
    setGeneralNotes(tempNotes);
    localStorage.setItem('balanceflow_general_notes', tempNotes);
    setIsEditingNotes(false);
    toast.success('Notes saved successfully!');
  };

  // Cancel editing notes
  const handleCancelNotes = () => {
    setTempNotes('');
    setIsEditingNotes(false);
  };

  const handleOpenModal = (task?: Task) => {
    if (task) {
      setEditingTask(task);
      setFormData({
        title: task.title,
        deadline: task.deadline,
        priority: task.priority,
        status: task.status,
        subtitle: task.subtitle,
        stressImpact: task.stressImpact
      });
    } else {
      setEditingTask(null);
      setFormData({
        title: '',
        deadline: '',
        priority: 'Medium',
        status: 'Not Started',
        subtitle: '',
        stressImpact: 'Medium'
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSave = () => {
    if (!formData.title || !formData.deadline) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, formData);
      toast.success('Task updated successfully!');
    } else {
      addTask(formData);
      toast.success('Task added successfully!');
    }

    handleCloseModal();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
      toast.success('Task deleted successfully!');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-[#EF4444] bg-[#FEF2F2] dark:bg-[#7F1D1D]';
      case 'Medium': return 'text-[#F59E0B] bg-[#FFFBEB] dark:bg-[#78350F]';
      case 'Low': return 'text-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]';
      default: return '';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-[#10B981] bg-[#ECFDF5] dark:bg-[#064E3B]';
      case 'In Progress': return 'text-[#4F46E5] bg-[#EEF2FF] dark:bg-[#312E81]';
      case 'Not Started': return 'text-[#6B7280] bg-[#F3F4F6] dark:bg-[#374151]';
      default: return '';
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    const priorityOrder = { High: 0, Medium: 1, Low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-[#111827] dark:text-[#F9FAFB] mb-2">Task Management</h1>
          <p className="text-[#6B7280]">Organize and track your tasks efficiently</p>
        </div>
        <Button 
          onClick={() => handleOpenModal()}
          className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add New Task
        </Button>
      </div>

      <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-[#E5E7EB] dark:border-[#374151] overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#F9FAFB] dark:bg-[#111827]">
              <TableHead className="text-[#111827] dark:text-[#F9FAFB]">Task Name</TableHead>
              <TableHead className="text-[#111827] dark:text-[#F9FAFB]">Deadline</TableHead>
              <TableHead className="text-[#111827] dark:text-[#F9FAFB]">Priority</TableHead>
              <TableHead className="text-[#111827] dark:text-[#F9FAFB]">Status</TableHead>
              <TableHead className="text-[#111827] dark:text-[#F9FAFB]">Subtitle / Notes</TableHead>
              <TableHead className="text-[#111827] dark:text-[#F9FAFB] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <CheckCircle className="w-12 h-12 text-[#6B7280]" />
                    <p className="text-[#6B7280]">No tasks yet. Click "Add New Task" to get started!</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              sortedTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium text-[#111827] dark:text-[#F9FAFB]">
                    {task.title}
                  </TableCell>
                  <TableCell className="text-[#6B7280]">
                    {format(new Date(task.deadline), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-[#6B7280] max-w-xs truncate">
                    {task.subtitle || '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenModal(task)}
                        className="hover:bg-[#F3F4F6] dark:hover:bg-[#374151]"
                      >
                        <Edit2 className="w-4 h-4 text-[#4F46E5]" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(task.id)}
                        className="hover:bg-[#FEF2F2] dark:hover:bg-[#7F1D1D]"
                      >
                        <Trash2 className="w-4 h-4 text-[#EF4444]" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Task Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-white dark:bg-[#1F2937] sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-[#111827] dark:text-[#F9FAFB]">
              {editingTask ? 'Edit Task' : 'Add New Task'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="title" className="text-[#111827] dark:text-[#F9FAFB]">Task Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter task title"
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>

            <div>
              <Label htmlFor="deadline" className="text-[#111827] dark:text-[#F9FAFB]">Deadline *</Label>
              <Input
                id="deadline"
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
              />
            </div>

            <div>
              <Label htmlFor="priority" className="text-[#111827] dark:text-[#F9FAFB]">Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value) => setFormData({ ...formData, priority: value as any })}
              >
                <SelectTrigger className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="status" className="text-[#111827] dark:text-[#F9FAFB]">Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value) => setFormData({ ...formData, status: value as any })}
              >
                <SelectTrigger className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="stressImpact" className="text-[#111827] dark:text-[#F9FAFB]">Stress Impact</Label>
              <Select 
                value={formData.stressImpact} 
                onValueChange={(value) => setFormData({ ...formData, stressImpact: value as any })}
              >
                <SelectTrigger className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">🟢 Low</SelectItem>
                  <SelectItem value="Medium">🟠 Medium</SelectItem>
                  <SelectItem value="High">🔴 High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="subtitle" className="text-[#111827] dark:text-[#F9FAFB]">Subtitle / Notes</Label>
              <Textarea
                id="subtitle"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="Add subtitle or notes..."
                className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={handleCloseModal}
              className="border-[#E5E7EB] dark:border-[#374151]"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSave}
              className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
            >
              {editingTask ? 'Update Task' : 'Add Task'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* General Notes Section */}
      <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-[#E5E7EB] dark:border-[#374151] overflow-hidden mt-6">
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <Label htmlFor="generalNotes" className="text-[#111827] dark:text-[#F9FAFB]">General Notes</Label>
            {!isEditingNotes && (
              <Button
                onClick={handleEditNotes}
                variant="outline"
                size="sm"
                className="border-[#E5E7EB] dark:border-[#374151]"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
          </div>
          <Textarea
            id="generalNotes"
            value={isEditingNotes ? tempNotes : generalNotes}
            onChange={(e) => setTempNotes(e.target.value)}
            placeholder="Add any general notes or reminders..."
            className="mt-2 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
            rows={4}
            disabled={!isEditingNotes}
          />
          {isEditingNotes && (
            <div className="flex justify-end gap-2 mt-4">
              <Button
                variant="outline"
                onClick={handleCancelNotes}
                className="border-[#E5E7EB] dark:border-[#374151]"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveNotes}
                className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
              >
                Save Notes
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}