import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Task } from '../../types/task.types';
import { useTaskStore, useUIStore } from '../../store';
import { ChevronDown, GripVertical, CheckSquare } from 'lucide-react';
import TaskItem from './TaskItem';

interface Props {
  tasks: Task[];
  completedTasks: Task[];
  selectedTaskId: string | null;
  onSelectTask: (id: string | null) => void;
}

export default function TaskList({ tasks, completedTasks, selectedTaskId, onSelectTask }: Props) {
  const { reorderTasks } = useTaskStore();
  const { completedExpanded, toggleCompletedExpanded } = useUIStore();

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const reordered = Array.from(tasks);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);
    const updated = reordered.map((t, i) => ({ ...t, order: i + 1 }));
    reorderTasks(updated);
  };

  if (tasks.length === 0 && completedTasks.length === 0) {
    return (
      <div className="task-list-scroll">
        <div className="empty-state">
          <CheckSquare size={48} color="var(--border)" />
          <p className="empty-state-text">No tasks here</p>
          <p className="empty-state-sub">Add a task above to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="task-list-scroll">
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="task-list">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              {tasks.map((task, index) => (
                <Draggable key={task.id} draggableId={task.id} index={index}>
                  {(prov, snapshot) => (
                    <div
                      ref={prov.innerRef}
                      {...prov.draggableProps}
                      className={`task-item ${selectedTaskId === task.id ? 'selected' : ''} ${snapshot.isDragging ? 'dragging' : ''}`}
                      onClick={() => onSelectTask(task.id === selectedTaskId ? null : task.id)}
                    >
                      <div className="task-drag-handle" {...prov.dragHandleProps}>
                        <GripVertical size={14} />
                      </div>
                      <TaskItem task={task} />
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Completed section */}
      {completedTasks.length > 0 && (
        <div className="completed-section">
          <div
            className={`completed-toggle ${completedExpanded ? 'open' : ''}`}
            onClick={toggleCompletedExpanded}
          >
            <ChevronDown size={14} className="completed-toggle-arrow" />
            Completed ({completedTasks.length})
          </div>
          {completedExpanded && (
            <div>
              {completedTasks.map((task) => (
                <div
                  key={task.id}
                  className={`task-item ${selectedTaskId === task.id ? 'selected' : ''}`}
                  onClick={() => onSelectTask(task.id === selectedTaskId ? null : task.id)}
                >
                  <div style={{ width: 16 }} />
                  <TaskItem task={task} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
